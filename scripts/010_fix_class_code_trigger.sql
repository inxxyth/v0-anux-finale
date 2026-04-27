-- 010_fix_class_code_trigger.sql
-- Fix the set_class_code trigger to bypass RLS when generating class codes

-- Drop existing trigger and function
DROP TRIGGER IF EXISTS set_class_code_trigger ON public.classes;
DROP FUNCTION IF EXISTS public.set_class_code();

-- Recreate function with SECURITY DEFINER to bypass RLS
CREATE OR REPLACE FUNCTION public.set_class_code()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER -- This allows the function to bypass RLS
AS $$
BEGIN
    IF NEW.class_code IS NULL OR NEW.class_code = '' THEN
        NEW.class_code := public.generate_class_code();
    END IF;
    RETURN NEW;
END;
$$;

-- Recreate trigger
CREATE TRIGGER set_class_code_trigger
    BEFORE INSERT ON public.classes
    FOR EACH ROW
    EXECUTE FUNCTION public.set_class_code();

-- Also ensure generate_class_code has SECURITY DEFINER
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
    -- Try to generate a unique code (avoid confusing characters: 0, O, 1, l, I)
    WHILE attempts < max_attempts LOOP
        new_code := upper(
            substr(
                array_to_string(
                    ARRAY[
                        substr('ABCDEFGHJKLMNPQRSTUVWXYZ', floor(random() * 23) + 1, 1),
                        substr('ABCDEFGHJKLMNPQRSTUVWXYZ', floor(random() * 23) + 1, 1),
                        substr('ABCDEFGHJKLMNPQRSTUVWXYZ', floor(random() * 23) + 1, 1),
                        substr('23456789', floor(random() * 7) + 1, 1),
                        substr('23456789', floor(random() * 7) + 1, 1),
                        substr('23456789', floor(random() * 7) + 1, 1)
                    ], ''
                ),
                1, 6
            )
        );
        
        -- Check if code already exists (SECURITY DEFINER allows this)
        SELECT EXISTS(SELECT 1 FROM public.classes WHERE class_code = new_code) INTO code_exists;
        
        IF NOT code_exists THEN
            RETURN new_code;
        END IF;
        
        attempts := attempts + 1;
    END LOOP;
    
    -- If we couldn't generate a unique code, raise an error
    RAISE EXCEPTION 'Could not generate unique class code after % attempts', max_attempts;
END;
$$;

-- Add helpful comment
COMMENT ON FUNCTION public.set_class_code() IS 
'Automatically generates a unique class code before insert. Uses SECURITY DEFINER to bypass RLS policies.';

-- Verify the fix
SELECT 
    proname as function_name,
    prosecdef as has_security_definer,
    proowner::regrole as owner
FROM pg_proc 
WHERE proname IN ('set_class_code', 'generate_class_code');
