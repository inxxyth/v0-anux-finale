-- 011_fix_classes_table_v2.sql
-- Fix missing class_code column in classes table

-- Step 1: Add column (allow NULL for now)
ALTER TABLE public.classes 
ADD COLUMN IF NOT EXISTS class_code TEXT;

-- Step 2: Generate codes for existing NULL rows (WITH TYPE CASTS)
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

-- Step 3: Add unique constraint (check if exists first)
DO $$
BEGIN
    -- Check if constraint already exists
    IF NOT EXISTS (
        SELECT 1 
        FROM pg_constraint 
        WHERE conname = 'classes_class_code_unique'
        AND conrelid = 'public.classes'::regclass
    ) THEN
        ALTER TABLE public.classes 
        ADD CONSTRAINT classes_class_code_unique UNIQUE (class_code);
        RAISE NOTICE 'Added unique constraint';
    ELSE
        RAISE NOTICE 'Unique constraint already exists';
    END IF;
END $$;

-- Step 4: Now safe to make NOT NULL
ALTER TABLE public.classes 
ALTER COLUMN class_code SET NOT NULL;

-- Step 5: Create trigger function (WITH TYPE CASTS)
CREATE OR REPLACE FUNCTION public.set_class_code()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    IF NEW.class_code IS NULL OR NEW.class_code = '' THEN
        NEW.class_code := upper(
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
    END IF;
    RETURN NEW;
END;
$$;

-- Step 6: Create trigger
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
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'classes' 
AND column_name = 'class_code';
