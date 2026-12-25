import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { Resend } from 'resend';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const resend = new Resend(process.env.RESEND_API_KEY);

export async function GET() {
  try {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const dateStr = tomorrow.toISOString().split('T')[0];

    // جلب الواجبات اللي موعدها بكرا مع بيانات الطالب
    const { data: assignments, error } = await supabase
      .from('assignments')
      .select('*, students(email, name)')
      .eq('due_date', dateStr);

    if (error) throw error;

    // إرسال الإيميلات
    if (assignments && assignments.length > 0) {
      for (const item of assignments) {
        await resend.emails.send({
          from: 'UniHub <onboarding@resend.dev>', // استبدله بإيميل الدومين المؤكد لاحقاً
          to: item.students.email,
          subject: `تذكير: موعد ${item.title} غداً!`,
          text: `مرحباً ${item.students.name}،\n\nهذا تذكير بأن موعد تسليم (${item.title}) هو غداً بتاريخ ${dateStr}.\n\nبالتوفيق!`,
        });
      }
    }

    return NextResponse.json({
      success: true,
      sent: assignments?.length || 0,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}