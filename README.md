# MANSORY // MATCHDAY — חבילת הפרויקט המלאה (Vercel + PWA)

אפליקציית ספורט ממוקדת ל**ריאל מדריד** ו**מכבי נתניה** בעיצוב שחור-קרבון ותכלת מנסורי, מוכנה להעלאה ישירה ל-**Vercel** ולהתקנה כאפליקציית **PWA** בטלפון (iPhone / Android).

## מבנה התיקיות
- `public/index.html` — האפליקציה המלאה (סקירה, חדשות, לוח משחקים, טבלאות, הרכבים, כפתור חזור ומרכז המשחק החי).
- `public/manifest.json` + `public/service-worker.js` + `public/icon.svg` — קבצי PWA להתקנה על מסך הבית.
- `public/hero.jpg` — באנר הקרבון והתכלת.
- `api/sports.js` — פונקציית שרת מאובטחת שמתחברת ל-**API-Football** (תוצאות חיות, לוחות משחקים, טבלאות והרכבים).
- `api/news.js` — פונקציית שרת שמושכת פידים של RSS (`Marca`, `BBC Sport`, `Sport5`, `ONE`) ומסננת **רק** כתבות על ריאל מדריד ומכבי נתניה.
- `vercel.json` — הגדרות ניתוב ושמירת Cache חכמה.

## העלאה לאוויר ב-5 שלבים פשוטים
1. **GitHub:** צור מאגר (Repository) חדש ב-GitHub והעלה אליו את כל הקבצים שבתוך התיקייה הזו.
2. **Vercel:** היכנס ל-[vercel.com](https://vercel.com), לחץ על **Add New Project**, ובחר את המאגר שהעלית.
3. **מפתח API (אופציונלי לחדשות RSS, חובה לתוצאות חיות):**
   הירשם בחינם ב-[api-football.com](https://www.api-football.com/) (או דרך RapidAPI), קבל מפתח והגדר ב-Vercel תחת **Settings -> Environment Variables**:
   - `API_FOOTBALL_KEY` = המפתח שלך
   - `SEASON` = `2026`
   - `REAL_MADRID_ID` = `541`
   - `MACCABI_NETANYA_ID` = `4501` (כדאי לוודא מול API-Football בהתאם לעונה)
4. **Deploy:** לחץ על **Deploy**. בתוך דקה תקבל כתובת `https://...vercel.app` חיה ומאובטחת.
5. **התקנה בטלפון:** פתח את הקישור מהאייפון (Safari -> שיתוף -> *הוסף למסך הבית*) או מאנדרואיד (Chrome -> תפריט -> *התקן אפליקציה*).

> **הערה:** גם אם עדיין לא הזנת `API_FOOTBALL_KEY`, האפליקציה לא תקרוס — היא תמשיך להציג את הנתונים השמורים ותעדכן אוטומטית את החדשות מ-`/api/news` ברגע שתעלה ל-Vercel.
