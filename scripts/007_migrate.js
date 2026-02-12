import postgres from "postgres";

const sql = postgres(process.env.POSTGRES_URL, { ssl: "require" });

async function migrate() {
  // Profiles
  await sql`
    CREATE TABLE IF NOT EXISTS public.profiles (
      id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
      full_name TEXT,
      avatar_url TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;
  await sql`ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY`;
  await sql`DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'profiles_select_own' AND tablename = 'profiles') THEN
      CREATE POLICY profiles_select_own ON public.profiles FOR SELECT USING (auth.uid() = id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'profiles_insert_own' AND tablename = 'profiles') THEN
      CREATE POLICY profiles_insert_own ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'profiles_update_own' AND tablename = 'profiles') THEN
      CREATE POLICY profiles_update_own ON public.profiles FOR UPDATE USING (auth.uid() = id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'profiles_delete_own' AND tablename = 'profiles') THEN
      CREATE POLICY profiles_delete_own ON public.profiles FOR DELETE USING (auth.uid() = id);
    END IF;
  END $$`;

  // Auto-create profile trigger
  await sql`
    CREATE OR REPLACE FUNCTION public.handle_new_user()
    RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
    BEGIN
      INSERT INTO public.profiles (id, full_name)
      VALUES (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
      ON CONFLICT (id) DO NOTHING;
      RETURN new;
    END;
    $$
  `;
  await sql`DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users`;
  await sql`CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user()`;

  // Subscriptions
  await sql`
    CREATE TABLE IF NOT EXISTS public.subscriptions (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
      stripe_customer_id TEXT,
      stripe_subscription_id TEXT,
      plan TEXT DEFAULT 'free',
      status TEXT DEFAULT 'active',
      current_period_end TIMESTAMPTZ,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;
  await sql`ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY`;
  await sql`DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'subs_select_own' AND tablename = 'subscriptions') THEN
      CREATE POLICY subs_select_own ON public.subscriptions FOR SELECT USING (auth.uid() = user_id);
    END IF;
  END $$`;

  // Classes
  await sql`
    CREATE TABLE IF NOT EXISTS public.classes (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      subject TEXT,
      color TEXT DEFAULT '#3b82f6',
      description TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;
  await sql`ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY`;
  await sql`DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'classes_select_own' AND tablename = 'classes') THEN
      CREATE POLICY classes_select_own ON public.classes FOR SELECT USING (auth.uid() = user_id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'classes_insert_own' AND tablename = 'classes') THEN
      CREATE POLICY classes_insert_own ON public.classes FOR INSERT WITH CHECK (auth.uid() = user_id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'classes_update_own' AND tablename = 'classes') THEN
      CREATE POLICY classes_update_own ON public.classes FOR UPDATE USING (auth.uid() = user_id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'classes_delete_own' AND tablename = 'classes') THEN
      CREATE POLICY classes_delete_own ON public.classes FOR DELETE USING (auth.uid() = user_id);
    END IF;
  END $$`;

  // Tasks
  await sql`
    CREATE TABLE IF NOT EXISTS public.tasks (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
      class_id UUID REFERENCES public.classes(id) ON DELETE SET NULL,
      title TEXT NOT NULL,
      description TEXT,
      due_date DATE,
      priority TEXT DEFAULT 'medium',
      completed BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;
  await sql`ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY`;
  await sql`DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'tasks_select_own' AND tablename = 'tasks') THEN
      CREATE POLICY tasks_select_own ON public.tasks FOR SELECT USING (auth.uid() = user_id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'tasks_insert_own' AND tablename = 'tasks') THEN
      CREATE POLICY tasks_insert_own ON public.tasks FOR INSERT WITH CHECK (auth.uid() = user_id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'tasks_update_own' AND tablename = 'tasks') THEN
      CREATE POLICY tasks_update_own ON public.tasks FOR UPDATE USING (auth.uid() = user_id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'tasks_delete_own' AND tablename = 'tasks') THEN
      CREATE POLICY tasks_delete_own ON public.tasks FOR DELETE USING (auth.uid() = user_id);
    END IF;
  END $$`;

  // Notes
  await sql`
    CREATE TABLE IF NOT EXISTS public.notes (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
      class_id UUID REFERENCES public.classes(id) ON DELETE SET NULL,
      title TEXT NOT NULL,
      content TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;
  await sql`ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY`;
  await sql`DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'notes_select_own' AND tablename = 'notes') THEN
      CREATE POLICY notes_select_own ON public.notes FOR SELECT USING (auth.uid() = user_id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'notes_insert_own' AND tablename = 'notes') THEN
      CREATE POLICY notes_insert_own ON public.notes FOR INSERT WITH CHECK (auth.uid() = user_id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'notes_update_own' AND tablename = 'notes') THEN
      CREATE POLICY notes_update_own ON public.notes FOR UPDATE USING (auth.uid() = user_id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'notes_delete_own' AND tablename = 'notes') THEN
      CREATE POLICY notes_delete_own ON public.notes FOR DELETE USING (auth.uid() = user_id);
    END IF;
  END $$`;

  // Flashcard Decks
  await sql`
    CREATE TABLE IF NOT EXISTS public.flashcard_decks (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
      class_id UUID REFERENCES public.classes(id) ON DELETE SET NULL,
      title TEXT NOT NULL,
      description TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;
  await sql`ALTER TABLE public.flashcard_decks ENABLE ROW LEVEL SECURITY`;
  await sql`DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'fd_select_own' AND tablename = 'flashcard_decks') THEN
      CREATE POLICY fd_select_own ON public.flashcard_decks FOR SELECT USING (auth.uid() = user_id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'fd_insert_own' AND tablename = 'flashcard_decks') THEN
      CREATE POLICY fd_insert_own ON public.flashcard_decks FOR INSERT WITH CHECK (auth.uid() = user_id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'fd_update_own' AND tablename = 'flashcard_decks') THEN
      CREATE POLICY fd_update_own ON public.flashcard_decks FOR UPDATE USING (auth.uid() = user_id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'fd_delete_own' AND tablename = 'flashcard_decks') THEN
      CREATE POLICY fd_delete_own ON public.flashcard_decks FOR DELETE USING (auth.uid() = user_id);
    END IF;
  END $$`;

  // Flashcards
  await sql`
    CREATE TABLE IF NOT EXISTS public.flashcards (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      deck_id UUID NOT NULL REFERENCES public.flashcard_decks(id) ON DELETE CASCADE,
      user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
      front TEXT NOT NULL,
      back TEXT NOT NULL,
      difficulty INT DEFAULT 0,
      last_reviewed TIMESTAMPTZ,
      next_review TIMESTAMPTZ,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;
  await sql`ALTER TABLE public.flashcards ENABLE ROW LEVEL SECURITY`;
  await sql`DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'fc_select_own' AND tablename = 'flashcards') THEN
      CREATE POLICY fc_select_own ON public.flashcards FOR SELECT USING (auth.uid() = user_id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'fc_insert_own' AND tablename = 'flashcards') THEN
      CREATE POLICY fc_insert_own ON public.flashcards FOR INSERT WITH CHECK (auth.uid() = user_id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'fc_update_own' AND tablename = 'flashcards') THEN
      CREATE POLICY fc_update_own ON public.flashcards FOR UPDATE USING (auth.uid() = user_id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'fc_delete_own' AND tablename = 'flashcards') THEN
      CREATE POLICY fc_delete_own ON public.flashcards FOR DELETE USING (auth.uid() = user_id);
    END IF;
  END $$`;

  // Chat messages for AI tutor
  await sql`
    CREATE TABLE IF NOT EXISTS public.chat_messages (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;
  await sql`ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY`;
  await sql`DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'cm_select_own' AND tablename = 'chat_messages') THEN
      CREATE POLICY cm_select_own ON public.chat_messages FOR SELECT USING (auth.uid() = user_id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'cm_insert_own' AND tablename = 'chat_messages') THEN
      CREATE POLICY cm_insert_own ON public.chat_messages FOR INSERT WITH CHECK (auth.uid() = user_id);
    END IF;
  END $$`;

  console.log("Migration completed successfully!");
  await sql.end();
}

migrate().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
