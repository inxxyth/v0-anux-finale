-- 012_fix_classes_full_schema.sql
-- Fix classes table - add all missing columns

-- Check current columns and add missing ones
DO $$
DECLARE
    col_exists boolean;
BEGIN
    -- Add class_code if missing
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'classes' AND column_name = 'class_code'
    ) INTO col_exists;
    
    IF NOT col_exists THEN
        ALTER TABLE public.classes ADD COLUMN class_code TEXT;
        RAISE NOTICE 'Added class_code column';
    END IF;
    
    -- Add max_students if missing
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'classes' AND column_name = 'max_students'
    ) INTO col_exists;
    
    IF NOT col_exists THEN
        ALTER TABLE public.classes ADD COLUMN max_students INTEGER DEFAULT 50;
        RAISE NOTICE 'Added max_students column';
    END IF;
    
    -- Add current_students if missing
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'classes' AND column_name = 'current_students'
    ) INTO col_exists;
    
    IF NOT col_exists THEN
        ALTER TABLE public.classes ADD COLUMN current_students INTEGER DEFAULT 0;
        RAISE NOTICE 'Added current_students column';
    END IF;
    
    -- Add is_active if missing
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'classes' AND column_name = 'is_active'
    ) INTO col_exists;
    
    IF NOT col_exists THEN
        ALTER TABLE public.classes ADD COLUMN is_active BOOLEAN DEFAULT TRUE;
        RAISE NOTICE 'Added is_active column';
    END IF;
END $$;

-- Generate class_code for existing rows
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

-- Make class_code NOT NULL
ALTER TABLE public.classes 
ALTER COLUMN class_code SET NOT NULL;

-- Add unique constraint
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'classes_class_code_unique'
        AND conrelid = 'public.classes'::regclass
    ) THEN
        ALTER TABLE public.classes 
        ADD CONSTRAINT classes_class_code_unique UNIQUE (class_code);
    END IF;
END $$;

-- Create trigger function for class_code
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

-- Create trigger
DROP TRIGGER IF EXISTS set_class_code_trigger ON public.classes;
CREATE TRIGGER set_class_code_trigger
    BEFORE INSERT ON public.classes
    FOR EACH ROW
    EXECUTE FUNCTION public.set_class_code();

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_classes_class_code ON public.classes(class_code);
CREATE INDEX IF NOT EXISTS idx_classes_teacher_id ON public.classes(teacher_id);

-- Verify all columns
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'classes'
ORDER BY ordinal_position;
