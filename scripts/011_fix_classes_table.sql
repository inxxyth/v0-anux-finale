-- 011_fix_classes_table.sql
-- Fix missing class_code column in classes table

-- Add class_code column if it doesn't exist (allow NULL initially)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'classes' 
        AND column_name = 'class_code'
    ) THEN
        ALTER TABLE public.classes 
        ADD COLUMN class_code TEXT;
        
        RAISE NOTICE 'Added class_code column to classes table';
    ELSE
        RAISE NOTICE 'class_code column already exists';
    END IF;
END $$;

-- First: Generate codes for any existing rows with NULL class_code
UPDATE public.classes 
SET class_code = upper(
    substr(
        array_to_string(
            ARRAY[
                substr('ABCDEFGHJKLMNPQRSTUVWXYZ'::text, (floor(random() * 23) + 1)::int, 1),
                substr('ABCDEFGHJKLMNPQRSTUVWXYZ'::text, (floor(random() * 23) + 1)::int, 1),
                substr('ABCDEFGHJKLMNPQRSTUVWXYZ'::text, (floor(random() * 23) + 1)::int, 1),
                substr('23456789'::text, (floor(random() * 7) + 1)::int, 1),
                substr('23456789'::text, (floor(random() * 7) + 1)::int, 1),
                substr('23456789'::text, (floor(random() * 7) + 1)::int, 1)
            ], ''
        ),
        1, 6
    )
)
WHERE class_code IS NULL OR class_code = '';

-- Second: Add UNIQUE constraint (will fail if there are duplicates, so we handle it)
DO $$
BEGIN
    -- Try to add unique constraint
    ALTER TABLE public.classes 
    ADD CONSTRAINT classes_class_code_unique UNIQUE (class_code);
EXCEPTION 
    WHEN duplicate_table OR unique_violation THEN
        RAISE NOTICE 'Unique constraint already exists or there are duplicates';
    WHEN OTHERS THEN
        RAISE NOTICE 'Could not add unique constraint: %', SQLERRM;
END $$;

-- Third: Now make the column NOT NULL (safe since all rows have values)
ALTER TABLE public.classes 
ALTER COLUMN class_code SET NOT NULL;

-- Create the function to generate class codes if it doesn't exist
CREATE OR REPLACE FUNCTION public.generate_class_code()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    new_code TEXT;
    code_exists BOOLEAN;
    attempts INTEGER := 0;
    max_attempts INTEGER := 10;
BEGIN
    WHILE attempts < max_attempts LOOP
        -- Generate 6-character code (avoiding confusing characters)
        new_code := upper(
            substr(
                array_to_string(
                    ARRAY[
                        substr('ABCDEFGHJKLMNPQRSTUVWXYZ'::text, (floor(random() * 23) + 1)::int, 1),
                        substr('ABCDEFGHJKLMNPQRSTUVWXYZ'::text, (floor(random() * 23) + 1)::int, 1),
                        substr('ABCDEFGHJKLMNPQRSTUVWXYZ'::text, (floor(random() * 23) + 1)::int, 1),
                        substr('23456789'::text, (floor(random() * 7) + 1)::int, 1),
                        substr('23456789'::text, (floor(random() * 7) + 1)::int, 1),
                        substr('23456789'::text, (floor(random() * 7) + 1)::int, 1)
                    ], ''
                ),
                1, 6
            )
        );
        
        -- Check if code exists
        SELECT EXISTS(SELECT 1 FROM public.classes WHERE class_code = new_code) INTO code_exists;
        
        IF NOT code_exists THEN
            RETURN new_code;
        END IF;
        
        attempts := attempts + 1;
    END LOOP;
    
    RAISE EXCEPTION 'Could not generate unique class code after % attempts', max_attempts;
END;
$$;

-- Create trigger function with SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.set_class_code()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    IF NEW.class_code IS NULL OR NEW.class_code = '' THEN
        NEW.class_code := public.generate_class_code();
    END IF;
    RETURN NEW;
END;
$$;

-- Drop and recreate trigger
DROP TRIGGER IF EXISTS set_class_code_trigger ON public.classes;

CREATE TRIGGER set_class_code_trigger
    BEFORE INSERT ON public.classes
    FOR EACH ROW
    EXECUTE FUNCTION public.set_class_code();

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_classes_class_code ON public.classes(class_code);

-- Verify the fix
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'classes' 
AND column_name = 'class_code';
