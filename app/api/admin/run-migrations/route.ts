import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"
import { readFileSync } from "fs"
import { join } from "path"

export async function POST() {
  try {
    const supabase = await createClient()
    
    // Read migration files
    const migration1 = readFileSync(join(process.cwd(), "scripts/006_update_user_role_schema.sql"), "utf8")
    const migration2 = readFileSync(join(process.cwd(), "scripts/007_create_classes_table.sql"), "utf8")
    const migration3 = readFileSync(join(process.cwd(), "scripts/008_create_student_classes_table.sql"), "utf8")
    
    // Execute migrations
    const { error: error1 } = await supabase.rpc("exec_sql", { sql: migration1 })
    if (error1) {
      console.error("Migration 1 error:", error1)
      // Try individual statements
      const statements = migration1.split(";").filter(s => s.trim())
      for (const statement of statements) {
        if (statement.trim()) {
          const { error } = await supabase.rpc("exec_sql", { sql: statement })
          if (error) console.error("Statement error:", error)
        }
      }
    }
    
    const { error: error2 } = await supabase.rpc("exec_sql", { sql: migration2 })
    if (error2) {
      console.error("Migration 2 error:", error2)
    }
    
    const { error: error3 } = await supabase.rpc("exec_sql", { sql: migration3 })
    if (error3) {
      console.error("Migration 3 error:", error3)
    }
    
    return NextResponse.json({ 
      success: true, 
      message: "Database migrations completed",
      errors: { error1, error2, error3 }
    })
  } catch (error) {
    console.error("Migration error:", error)
    return NextResponse.json({ 
      success: false, 
      error: error instanceof Error ? error.message : "Unknown error"
    }, { status: 500 })
  }
}
