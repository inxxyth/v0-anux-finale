"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { GraduationCap, Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"

export function Header() {
  const [open, setOpen] = useState(false)
  const [authenticated, setAuthenticated] = useState(false)
  const supabase = createClient()
  useEffect(() => { supabase.auth.getUser().then(({ data }) => setAuthenticated(!!data.user)); const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => setAuthenticated(!!session)); return () => subscription.unsubscribe() }, [supabase])
  const links = [["Product", "#product"], ["How it works", "#features"], ["Stories", "#testimonials"], ["Pricing", "#pricing"]]
  return <header className="sticky top-0 z-50 border-b border-border/80 bg-background/85 backdrop-blur-xl"><div className="container mx-auto flex h-18 items-center justify-between px-5 md:px-8"><Link href="/" className="flex items-center gap-2.5"><span className="flex size-9 items-center justify-center rounded-xl bg-foreground text-background shadow-sm"><GraduationCap className="size-5" /></span><span className="text-lg font-semibold tracking-[-0.03em]">Anux<span className="text-primary">.</span></span></Link><nav className="hidden items-center gap-8 md:flex">{links.map(([label, href]) => <Link key={label} href={href} className="text-sm font-medium text-muted-foreground transition hover:text-foreground">{label}</Link>)}</nav><div className="hidden items-center gap-3 md:flex">{authenticated ? <Button asChild size="sm" className="rounded-lg"><Link href="/dashboard">Open workspace</Link></Button> : <><Link href="/auth/login" className="px-3 text-sm font-semibold text-muted-foreground hover:text-foreground">Sign in</Link><Button asChild size="sm" className="rounded-lg"><Link href="/auth/signup">Start for free</Link></Button></>}</div><button className="rounded-lg p-2 hover:bg-muted md:hidden" onClick={() => setOpen(!open)} aria-label={open ? "Close menu" : "Open menu"}>{open ? <X /> : <Menu />}</button></div><AnimatePresence>{open && <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="border-t border-border bg-background md:hidden"><nav className="container mx-auto flex flex-col gap-1 px-5 py-4">{links.map(([label, href]) => <Link key={label} href={href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 text-sm font-semibold hover:bg-muted">{label}</Link>)}<div className="mt-3 flex gap-3 border-t border-border pt-4"><Button variant="outline" asChild className="flex-1 rounded-lg"><Link href="/auth/login">Sign in</Link></Button><Button asChild className="flex-1 rounded-lg"><Link href="/auth/signup">Start free</Link></Button></div></nav></motion.div>}</AnimatePresence></header>
}
