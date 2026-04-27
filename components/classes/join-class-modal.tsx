'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { createClient } from '@/lib/supabase/client';
import { Plus, CheckCircle, X, Loader2, Copy } from 'lucide-react';
import { cn } from "@/lib/utils";
import { toast } from 'sonner';
import { materialCard, materialButton, materialIcon, materialTypography, dashboardComponents } from '@/lib/material-design';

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
      const normalizedCode = classCode.toUpperCase().trim();
      console.log('Looking for class with code:', normalizedCode);
      
      const { data: classData, error: classError } = await supabase
        .from('classes')
        .select('*')
        .eq('class_code', normalizedCode)
        .eq('is_active', true)
        .single();

      console.log('Class lookup result:', { classData, classError: JSON.stringify(classError), normalizedCode });

      // Handle case where no rows found (PGRST116 = "JSON object requested, multiple (or no) rows returned")
      if (classError || !classData) {
        console.error('Class lookup failed:', { 
          code: classError?.code, 
          message: classError?.message, 
          details: classError?.details,
          hint: classError?.hint
        });
        
        if (classError?.code === 'PGRST116' || !classData) {
          setError(`Invalid class code "${normalizedCode}". Please check and try again.`);
        } else {
          setError(`Error: ${classError?.message || 'Unknown error'}`);
        }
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
      console.log('Joining class:', { student_id: user.id, class_id: classData.id });
      
      const { error: joinError } = await supabase
        .from('student_classes')
        .insert({
          student_id: user.id,
          class_id: classData.id,
        });

      if (joinError) {
        console.error('Join error details:', JSON.stringify(joinError, null, 2));
        if (joinError.message?.includes('row-level security')) {
          setError('Permission denied. Unable to join class.');
        } else if (joinError.message?.includes('foreign key')) {
          setError('Invalid class or student reference.');
        } else {
          setError(`Failed to join class: ${joinError.message || 'Please try again.'}`);
        }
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
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className={cn(materialCard.elevated, "w-full max-w-md")}
      >
        {/* Header - Material Design */}
        <div className="flex items-center justify-between p-6 border-b-2 border-border">
          <div className="flex items-center gap-3">
            <div className={cn(materialIcon.medium, "bg-primary text-white")}>
              <Plus className="w-5 h-5" />
            </div>
            <h2 className={cn(materialTypography.headlineMedium)}>Join Class</h2>
          </div>
          <button
            onClick={handleClose}
            className="p-2 border-2 border-border hover:bg-secondary transition-colors rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form - Material Design */}
        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-4">
            <div>
              <label className={cn(materialTypography.labelMedium, "block mb-2")}>Class Code</label>
              <input
                type="text"
                value={classCode}
                onChange={(e) => setClassCode(e.target.value.toUpperCase())}
                placeholder="Enter 6-8 character code"
                className="w-full border-2 border-border rounded-lg p-3 font-mono text-center text-lg focus:border-primary focus:outline-none transition-colors"
                maxLength={8}
              />
              <p className={cn(materialTypography.bodySmall, "mt-2 text-muted-foreground")}>
                Ask your teacher for the class code
              </p>
            </div>

            {error && (
              <div className="border-2 border-error bg-error-50 p-3 text-error rounded-lg">
                {error}
              </div>
            )}

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={handleClose}
                className={cn(materialButton.outlined, "flex-1")}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading || !classCode.trim()}
                className={cn(materialButton.contained, "flex-1 disabled:opacity-50")}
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

        {/* Footer Info - Material Design */}
        <div className="border-t-2 border-border p-4 bg-secondary">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <CheckCircle className="w-4 h-4" />
            <span className={cn(materialTypography.bodySmall, "font-medium")}>Class codes are case-insensitive</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
