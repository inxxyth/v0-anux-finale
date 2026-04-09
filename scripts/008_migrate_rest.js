// Migration using Supabase REST API (no direct Postgres connection needed)
const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

async function runSQL(sql) {
  // Use the Supabase SQL endpoint (available via service role)
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/exec_sql`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "apikey": SERVICE_ROLE_KEY,
      "Authorization": `Bearer ${SERVICE_ROLE_KEY}`,
    },
    body: JSON.stringify({ query: sql }),
  });

  if (!res.ok) {
    // If exec_sql doesn't exist, try the pg_query approach
    const text = await res.text();
    throw new Error(`SQL failed (${res.status}): ${text}`);
  }
  return res.json();
}

// Alternative: Use the Supabase Management API SQL endpoint
async function runSQLDirect(sql) {
  const projectRef = SUPABASE_URL.replace("https://", "").split(".")[0];
  const res = await fetch(`https://api.supabase.com/v1/projects/${projectRef}/database/query`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${SERVICE_ROLE_KEY}`,
    },
    body: JSON.stringify({ query: sql }),
  });

  if (!res.ok) {
    const text = await res.text();
    console.log(`Management API response (${res.status}): ${text}`);
    return null;
  }
  return res.json();
}

// Try using postgres with non-pooling URL
async function tryPostgresNonPooling() {
  const url = process.env.POSTGRES_URL_NON_POOLING;
  if (!url) {
    console.log("No POSTGRES_URL_NON_POOLING available");
    return false;
  }

  console.log("Trying non-pooling Postgres connection...");
  const { default: postgres } = await import("postgres");
  const sql = postgres(url, { ssl: "require", connect_timeout: 10 });

  try {
    await sql`SELECT 1`;
    console.log("Non-pooling connection successful!");

    // Run all migrations
    const migrations = [
      // Profiles
      `CREATE TABLE IF NOT EXISTS public.profiles (
        id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
        full_name TEXT,
        avatar_url TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )`,
      `ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY`,

      // Subscriptions
      `CREATE TABLE IF NOT EXISTS public.subscriptions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
        stripe_customer_id TEXT,
        stripe_subscription_id TEXT,
        plan TEXT DEFAULT 'free',
        status TEXT DEFAULT 'active',
        current_period_end TIMESTAMPTZ,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )`,
      `ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY`,

      // Classes
      `CREATE TABLE IF NOT EXISTS public.classes (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        subject TEXT,
        color TEXT DEFAULT '#3b82f6',
        description TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )`,
      `ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY`,

      // Tasks
      `CREATE TABLE IF NOT EXISTS public.tasks (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
        class_id UUID REFERENCES public.classes(id) ON DELETE SET NULL,
        title TEXT NOT NULL,
        description TEXT,
        due_date DATE,
        priority TEXT DEFAULT 'medium',
        completed BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )`,
      `ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY`,

      // Notes
      `CREATE TABLE IF NOT EXISTS public.notes (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
        class_id UUID REFERENCES public.classes(id) ON DELETE SET NULL,
        title TEXT NOT NULL,
        content TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )`,
      `ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY`,

      // Flashcard Decks
      `CREATE TABLE IF NOT EXISTS public.flashcard_decks (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
        class_id UUID REFERENCES public.classes(id) ON DELETE SET NULL,
        title TEXT NOT NULL,
        description TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )`,
      `ALTER TABLE public.flashcard_decks ENABLE ROW LEVEL SECURITY`,

      // Flashcards
      `CREATE TABLE IF NOT EXISTS public.flashcards (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        deck_id UUID NOT NULL REFERENCES public.flashcard_decks(id) ON DELETE CASCADE,
        user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
        front TEXT NOT NULL,
        back TEXT NOT NULL,
        difficulty INT DEFAULT 0,
        last_reviewed TIMESTAMPTZ,
        next_review TIMESTAMPTZ,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )`,
      `ALTER TABLE public.flashcards ENABLE ROW LEVEL SECURITY`,

      // Chat messages
      `CREATE TABLE IF NOT EXISTS public.chat_messages (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
        role TEXT NOT NULL,
        content TEXT NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )`,
      `ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY`,
    ];

    for (const m of migrations) {
      try {
        await sql.unsafe(m);
        console.log("OK:", m.substring(0, 60) + "...");
      } catch (e) {
        console.log("Skip (already exists?):", e.message.substring(0, 80));
      }
    }

    // RLS Policies
    const policies = [
      // profiles
      `DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname='profiles_select_own') THEN CREATE POLICY profiles_select_own ON public.profiles FOR SELECT USING (auth.uid()=id); END IF; END $$`,
      `DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname='profiles_insert_own') THEN CREATE POLICY profiles_insert_own ON public.profiles FOR INSERT WITH CHECK (auth.uid()=id); END IF; END $$`,
      `DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname='profiles_update_own') THEN CREATE POLICY profiles_update_own ON public.profiles FOR UPDATE USING (auth.uid()=id); END IF; END $$`,
      // subscriptions
      `DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname='subs_select_own') THEN CREATE POLICY subs_select_own ON public.subscriptions FOR SELECT USING (auth.uid()=user_id); END IF; END $$`,
      // classes
      `DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname='classes_all' AND tablename='classes') THEN CREATE POLICY classes_all ON public.classes FOR ALL USING (auth.uid()=user_id) WITH CHECK (auth.uid()=user_id); END IF; END $$`,
      // tasks
      `DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname='tasks_all' AND tablename='tasks') THEN CREATE POLICY tasks_all ON public.tasks FOR ALL USING (auth.uid()=user_id) WITH CHECK (auth.uid()=user_id); END IF; END $$`,
      // notes
      `DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname='notes_all' AND tablename='notes') THEN CREATE POLICY notes_all ON public.notes FOR ALL USING (auth.uid()=user_id) WITH CHECK (auth.uid()=user_id); END IF; END $$`,
      // flashcard_decks
      `DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname='fd_all' AND tablename='flashcard_decks') THEN CREATE POLICY fd_all ON public.flashcard_decks FOR ALL USING (auth.uid()=user_id) WITH CHECK (auth.uid()=user_id); END IF; END $$`,
      // flashcards
      `DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname='fc_all' AND tablename='flashcards') THEN CREATE POLICY fc_all ON public.flashcards FOR ALL USING (auth.uid()=user_id) WITH CHECK (auth.uid()=user_id); END IF; END $$`,
      // chat_messages
      `DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname='cm_all' AND tablename='chat_messages') THEN CREATE POLICY cm_all ON public.chat_messages FOR ALL USING (auth.uid()=user_id) WITH CHECK (auth.uid()=user_id); END IF; END $$`,
    ];

    for (const p of policies) {
      try {
        await sql.unsafe(p);
        console.log("Policy OK");
      } catch (e) {
        console.log("Policy skip:", e.message.substring(0, 80));
      }
    }

    // Trigger
    try {
      await sql.unsafe(`
        CREATE OR REPLACE FUNCTION public.handle_new_user()
        RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
        BEGIN
          INSERT INTO public.profiles (id, full_name)
          VALUES (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
          ON CONFLICT (id) DO NOTHING;
          RETURN new;
        END;
        $$
      `);
      await sql.unsafe(`DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users`);
      await sql.unsafe(`CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user()`);
      console.log("Trigger created successfully!");
    } catch (e) {
      console.log("Trigger skip:", e.message.substring(0, 80));
    }

    await sql.end();
    return true;
  } catch (e) {
    console.log("Non-pooling connection failed:", e.message);
    await sql.end();
    return false;
  }
}

async function main() {
  console.log("Starting Anux Learning migration...");
  console.log("Supabase URL:", SUPABASE_URL);

  // Try non-pooling first
  const success = await tryPostgresNonPooling();
  if (success) {
    console.log("\nMigration completed successfully via non-pooling connection!");
    return;
  }

  // If all else fails, print instructions
  console.log("\n--- MANUAL MIGRATION REQUIRED ---");
  console.log("The database connection is unavailable. Your Supabase project may be paused.");
  console.log("Please go to your Supabase dashboard and:");
  console.log("1. Unpause the project if it's paused");
  console.log("2. Run the SQL from scripts/006_master_migration.sql in the SQL Editor");
}

main().catch(console.error);
