'use client';

import React, { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Plus, CheckCircle, X, Loader2, Copy } from 'lucide-react';
import { cn } from "@/lib/utils";
import { toast } from 'sonner';

// Exact neobrutalist design constants from existing codebase
const neo = "border-[3px] border-foreground bg-background shadow-[4px_4px_0px_0px_#000000]"
const neoSm = "border-2 border-foreground shadow-[3px_3px_0_0_#000000]"
const neoCard = "border-[3px] border-foreground bg-background shadow-[6px_6px_0px_0px_#000000]"
const neoBtn = "border-[3px] border-foreground font-bold shadow-[4px_4px_0px_0px_#000000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000000] transition-all"

interface JoinClassModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function JoinClassModal({ isOpen, onClose, onSuccess }: JoinClassModalProps) {
  const [classCode, setClassCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!classCode.trim()) {
      setError('Please enter a class code');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError('You must be logged in to join a class');
        setIsLoading(false);
        return;
      }

      // Find the class with the given code
      const { data: classData, error: classError } = await supabase
        .from('classes')
        .select('*')
        .eq('class_code', classCode.toUpperCase().trim())
        .eq('is_active', true)
        .single();

      if (classError || !classData) {
        setError('Invalid class code. Please check and try again.');
        setIsLoading(false);
        return;
      }

      // Check if user is already enrolled
      const { data: existingEnrollment } = await supabase
        .from('student_classes')
        .select('*')
        .eq('student_id', user.id)
        .eq('class_id', classData.id)
        .single();

      if (existingEnrollment) {
        setError('You are already enrolled in this class');
        setIsLoading(false);
        return;
      }

      // Check if class has reached max students
      if (classData.current_students >= classData.max_students) {
        setError('This class has reached its maximum capacity');
        setIsLoading(false);
        return;
      }

      // Join the class
      const { error: joinError } = await supabase
        .from('student_classes')
        .insert({
          student_id: user.id,
          class_id: classData.id,
        });

      if (joinError) {
        console.error('Join error:', joinError);
        setError('Failed to join class. Please try again.');
        setIsLoading(false);
        return;
      }

      // Success!
      toast.success(`Successfully joined ${classData.name}!`);
      setClassCode('');
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Join class error:', error);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setClassCode('');
    setError(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className={cn(neoCard, "w-full max-w-md bg-background")}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b-2 border-foreground">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 border-4 border-foreground bg-primary rounded flex items-center justify-center">
              <Plus className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-2xl font-black">Join Class</h2>
          </div>
          <button
            onClick={handleClose}
            className="p-2 border-2 border-foreground hover:bg-secondary transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-4">
            <div>
              <label className="block font-bold mb-2">Class Code</label>
              <input
                type="text"
                value={classCode}
                onChange={(e) => setClassCode(e.target.value.toUpperCase())}
                placeholder="Enter 6-8 character code"
                className={cn("w-full", neoSm, "p-3 font-mono text-center text-lg")}
                maxLength={8}
              />
              <p className="text-sm text-muted-foreground mt-2">
                Ask your teacher for the class code
              </p>
            </div>

            {error && (
              <div className="border-4 border-red-500 bg-red-50 p-3 text-red-700 font-bold">
                {error}
              </div>
            )}

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={handleClose}
                className={cn(neoBtn, "flex-1 bg-secondary")}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading || !classCode.trim()}
                className={cn(neoBtn, "flex-1 bg-primary text-primary-foreground disabled:opacity-50")}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Joining...
                  </>
                ) : (
                  'Join Class'
                )}
              </button>
            </div>
          </div>
        </form>

        {/* Footer Info */}
        <div className="border-t-2 border-foreground p-4 bg-secondary/30">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <CheckCircle className="w-4 h-4" />
            <span className="font-medium">Class codes are case-insensitive</span>
          </div>
        </div>
      </div>
    </div>
  );
}
