import type { ActivityCategory } from "@/domain";
import { type LocalizedText, localized } from "@/domain";

/** UI chrome strings, authored in all three first-class languages. */
export const UI = {
  appName: localized("আস-সালিহাহ", "As-Saaliyah", "الصالحة"),
  tagline: localized(
    "দৈনন্দিন ইসলামিক আমল",
    "Daily Islamic activities",
    "الأعمال اليومية",
  ),
  today: localized("আজ", "Today", "اليوم"),
  language: localized("ভাষা", "Language", "اللغة"),
  ramadanMode: localized("রমজান মোড", "Ramadan mode", "وضع رمضان"),
  manage: localized("ব্যবস্থাপনা", "Manage", "إدارة"),
  done: localized("সম্পন্ন", "Done", "تم"),
  markDone: localized("সম্পন্ন করুন", "Mark done", "وضع علامة تم"),
  undo: localized("পূর্বাবস্থায়", "Undo", "تراجع"),
  addActivity: localized("নতুন আমল", "Add activity", "إضافة عمل"),
  titleField: localized("শিরোনাম", "Title", "العنوان"),
  categoryField: localized("বিভাগ", "Category", "الفئة"),
  save: localized("সংরক্ষণ", "Save", "حفظ"),
  cancel: localized("বাতিল", "Cancel", "إلغاء"),
  remove: localized("মুছুন", "Remove", "حذف"),
  custom: localized("নিজস্ব", "Custom", "مخصص"),
  preset: localized("প্রিসেট", "Preset", "مُعد مسبقًا"),
  noActivities: localized(
    "আজকের জন্য কোনো আমল নেই",
    "No activities for today",
    "لا توجد أعمال لهذا اليوم",
  ),
  progressOf: localized("সম্পন্ন", "completed", "مكتمل"),
} as const;

export const CATEGORY_LABEL: Readonly<Record<ActivityCategory, LocalizedText>> = {
  salah: localized("নামাজ", "Salah", "الصلاة"),
  quran: localized("কুরআন", "Quran", "القرآن"),
  hadith: localized("হাদিস", "Hadith", "الحديث"),
  dhikr: localized("জিকির", "Dhikr", "الذكر"),
  dua: localized("দোয়া", "Dua", "الدعاء"),
  fasting: localized("রোজা", "Fasting", "الصيام"),
  learning: localized("শিক্ষা", "Learning", "التعلم"),
  charity: localized("দান", "Charity", "الصدقة"),
  custom: localized("নিজস্ব", "Custom", "مخصص"),
};
