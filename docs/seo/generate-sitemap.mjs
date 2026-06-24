/* ============================================================================
   Fitness OS — Website Architecture & Content Ecosystem GENERATOR
   ----------------------------------------------------------------------------
   Encodes the full site architecture + every programmatic page-type as seed
   lists + combinatorial rules, then emits spreadsheet-ready CSVs:
     - fitness-os-master-sitemap.csv   (every row, all categories)
     - per-category CSVs under ./out/
     - _summary.json                   (counts + traffic model)

   Run:  node docs/seo/generate-sitemap.mjs
   ============================================================================ */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dir = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dir, 'out');
mkdirSync(OUT, { recursive: true });

const exercises = JSON.parse(readFileSync(join(__dir, 'data/exercises.json'), 'utf8'));
const glossary  = JSON.parse(readFileSync(join(__dir, 'data/glossary.json'), 'utf8'));

/* ---- 19-column schema (exact order requested) ---- */
const COLS = [
  'Page Category','Parent Category','Subcategory','Page Name','URL Slug',
  'Search Intent','Target Audience','Funnel Stage','Priority','Difficulty',
  'Estimated Search Volume','Revenue Potential','Internal Links','Related Pages',
  'Content Type','Programmatic SEO Potential','AI Overview Potential',
  'Conversion Goal','Build Phase',
];

const rows = [];
const vol = (s) => ({5:'50k–200k+',4:'10k–50k',3:'1k–10k',2:'100–1k',1:'<100'}[s] || '1k–10k');
const add = (r) => rows.push({
  'Page Category': r.cat, 'Parent Category': r.parent || '', 'Subcategory': r.sub || '',
  'Page Name': r.name, 'URL Slug': r.slug,
  'Search Intent': r.intent, 'Target Audience': r.aud, 'Funnel Stage': r.funnel,
  'Priority': r.prio, 'Difficulty': r.diff, 'Estimated Search Volume': typeof r.vol==='number'?vol(r.vol):r.vol,
  'Revenue Potential': r.rev, 'Internal Links': r.links || '', 'Related Pages': r.rel || '',
  'Content Type': r.ctype, 'Programmatic SEO Potential': r.prog, 'AI Overview Potential': r.aio,
  'Conversion Goal': r.cta, 'Build Phase': r.phase,
});

/* =========================================================================
   1) CORE SITE ARCHITECTURE  (hand-authored money + product + trust pages)
   ========================================================================= */
const core = [
  // top of funnel product / home
  ['Home','','','Fitness OS — Home','/','Navigational','All lifters','MoFu','P0','Medium',5,'High','/features;/pricing;/workout-tracker;/programs;/tools','Landing page','Landing page','No','Medium','Signup',1],
  // features hub + per-pillar product pages (these are the app's 9 pillars)
  ['Product','','Features','Features Overview','/features','Commercial','All lifters','MoFu','P0','Medium',3,'High','/workout-tracker;/progressive-overload;/nutrition-tracker;/analytics','Pillar','Landing page','No','Medium','Signup',1],
  ['Product','Features','Workout Tracking','Workout Tracker','/workout-tracker','Commercial','Lifters','MoFu','P0','High',4,'High','/progressive-overload;/exercises;/programs;/import-from-strong','Pillar','Landing page','Partial','Medium','Signup',1],
  ['Product','Features','Progressive Overload','Progressive Overload Tracker','/progressive-overload','Commercial','Lifters','MoFu','P0','High',3,'High','/workout-tracker;/analytics;/glossary/progressive-overload','Pillar','Landing page','Partial','High','Signup',1],
  ['Product','Features','Nutrition Tracking','Nutrition Tracker','/nutrition-tracker','Commercial','Cutters/bulkers','MoFu','P0','High',4,'High','/tools/macro-calculator;/tools/tdee-calculator;/analytics','Pillar','Landing page','Partial','Medium','Signup',1],
  ['Product','Features','Habit Tracking','Habit Tracker','/habit-tracker','Commercial','Consistency seekers','MoFu','P1','Medium',3,'Medium','/features;/analytics;/community/challenges','Pillar','Landing page','Partial','Medium','Signup',2],
  ['Product','Features','Recovery Tracking','Recovery & Sleep Tracker','/recovery-tracker','Commercial','Athletes','MoFu','P1','Medium',3,'Medium','/analytics;/glossary/deload;/blog/recovery','Pillar','Landing page','Partial','Medium','Signup',2],
  ['Product','Features','Sleep Tracking','Sleep Tracker','/sleep-tracker','Commercial','Health optimizers','MoFu','P2','Medium',3,'Medium','/recovery-tracker;/blog/sleep','Pillar','Landing page','Partial','Medium','Signup',2],
  ['Product','Features','Strength Analytics','Strength Analytics','/analytics','Commercial','Data-driven lifters','MoFu','P0','High',3,'High','/progressive-overload;/tools/strength-standards;/workout-tracker','Pillar','Landing page','Partial','Medium','Signup',1],
  ['Product','Features','Coaching','AI Coaching','/coaching','Commercial','Beginners/intermediate','MoFu','P1','Medium',3,'High','/features;/programs;/community','Pillar','Landing page','No','Medium','Upgrade to Pro',2],
  ['Product','Features','Community','Community','/community','Commercial','Social lifters','MoFu','P1','Medium',3,'Medium','/community/challenges;/community/leaderboards;/community/transformations','Pillar','Landing page','Partial','Low','Community join',2],
  ['Product','Features','Web App','Web App (no download)','/web-app','Commercial','Desktop users','MoFu','P1','Medium',3,'High','/features;/pricing;/import','Pillar','Landing page','No','Medium','Signup',1],
  ['Product','Features','Apps','iOS App','/ios-app','Navigational','iPhone users','MoFu','P2','Medium',3,'Medium','/web-app;/android-app','Landing','Landing page','No','Low','App install',2],
  ['Product','Features','Apps','Android App','/android-app','Navigational','Android users','MoFu','P2','Medium',3,'Medium','/web-app;/ios-app','Landing','Landing page','No','Low','App install',2],
  ['Product','Features','Apps','Apple Watch App','/apple-watch-app','Commercial','Watch users','MoFu','P3','Low',2,'Medium','/ios-app;/features','Landing','Landing page','No','Low','App install',3],
  ['Product','Features','Integrations','Integrations','/integrations','Commercial','Power users','MoFu','P2','Medium',2,'Medium','/integrations/apple-health;/integrations/google-fit','Hub','Landing page','Yes','Low','Signup',3],
  ['Product','Features','Coach Dashboard','Coach Dashboard','/coach-dashboard','Commercial','Coaches/trainers','MoFu','P2','Medium',2,'High','/coaching;/teams;/pricing','Pillar','Landing page','No','Low','Upgrade to Pro',3],
  ['Product','Features','Teams','Teams & Gyms','/teams','Commercial','Gyms/teams','MoFu','P2','Medium',2,'High','/coach-dashboard;/pricing','Pillar','Landing page','No','Low','Partnership lead',3],
  ['Product','Features','API','Developer API','/api','Commercial','Developers','MoFu','P3','Low',1,'Medium','/integrations;/features','Pillar','Landing page','No','Low','Email capture',4],
  // pricing + conversion
  ['Conversion','','Pricing','Pricing','/pricing','Commercial','Evaluators','BoFu','P0','Medium',3,'High','/features;/compare;/coaching','Landing','Pricing page','No','Medium','Signup',1],
  ['Conversion','','Migration','Import Your Data','/import','Transactional','Switchers','BoFu','P1','Medium',3,'High','/import-from-strong;/import-from-hevy;/workout-tracker','Hub','Landing page','Yes','Low','Signup',1],
  // import-from-[app] money pages (switchers = highest intent)
  ...['Strong','Hevy','JEFIT','Fitbod','Boostcamp','a Spreadsheet','Excel','Google Sheets'].map(a=>[
    'Conversion','Migration','Import','Import from '+a, '/import-from-'+a.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),
    'Transactional','Switchers from '+a,'BoFu','P1','Low',3,'High','/import;/workout-tracker;/compare','Landing','Comparison/landing','Yes','Low','Signup',2]),
  // free-tools hub + content hubs
  ['Tools','','Hub','Free Fitness Tools & Calculators','/tools','Commercial','All','ToFu','P0','Medium',4,'High','/tools/tdee-calculator;/tools/1rm-calculator;/tools/macro-calculator','Hub','Tool hub','Yes','Medium','Free tool → signup',1],
  ['Programs','','Hub','Workout Programs','/programs','Informational','All lifters','ToFu','P0','High',5,'Medium','/programs/push-pull-legs;/programs/5x5-workout;/program-generator','Hub','Program hub','Yes','High','Signup',1],
  ['Exercises','','Hub','Exercise Library','/exercises','Informational','All lifters','ToFu','P0','High',5,'Low','/exercises/muscle/chest;/exercises/equipment/dumbbell','Hub','Exercise hub','Yes','High','Signup',1],
  ['Glossary','','Hub','Fitness Glossary','/glossary','Informational','Beginners','ToFu','P1','Medium',3,'Low','/glossary/hypertrophy;/glossary/progressive-overload','Hub','Glossary hub','Yes','High','Email capture',2],
  ['Blog','','Hub','Fitness Blog','/blog','Informational','All','ToFu','P1','Medium',4,'Low','/blog/muscle-building;/blog/fat-loss','Hub','Blog hub','Yes','Medium','Email capture',1],
  ['Compare','','Hub','Best Workout Tracker Apps','/compare','Commercial','App shoppers','BoFu','P0','High',4,'High','/compare/fitness-os-vs-hevy;/compare/fitness-os-vs-strong','Hub','Comparison hub','Yes','High','Signup',1],
  ['Directory','','Hub','Fitness Directories','/directory','Informational','Researchers','ToFu','P2','Medium',2,'Medium','/influencers;/gyms;/coaches','Hub','Directory hub','Yes','Low','Email capture',3],
  // trust / company / legal
  ['Company','','About','About Fitness OS','/about','Navigational','All','MoFu','P2','Low',2,'Low','/blog;/careers','Static','Company page','No','Low','Signup',2],
  ['Company','','Careers','Careers','/careers','Navigational','Job seekers','ToFu','P3','Low',1,'Low','/about','Static','Company page','No','Low','Email capture',4],
  ['Company','','Contact','Contact','/contact','Navigational','All','MoFu','P3','Low',1,'Low','/about','Static','Company page','No','Low','Partnership lead',4],
  ['Trust','','Security','Security & Privacy','/security','Navigational','Privacy-conscious','BoFu','P2','Low',2,'Low','/privacy;/pricing','Static','Trust page','No','Low','Signup',2],
  ['Trust','','Legal','Privacy Policy','/privacy','Navigational','All','BoFu','P3','Low',1,'Low','/terms','Static','Legal','No','Low','—',2],
  ['Trust','','Legal','Terms of Service','/terms','Navigational','All','BoFu','P3','Low',1,'Low','/privacy','Static','Legal','No','Low','—',2],
];
core.forEach(c => add({
  cat:c[0],parent:c[1],sub:c[2],name:c[3],slug:c[4],intent:c[5],aud:c[6],funnel:c[7],prio:c[8],
  diff:c[9],vol:c[10],rev:c[11],links:c[12],ctype:c[13],ctypeDup:c[14],prog:c[15],aio:c[16],cta:c[17],phase:c[18],
  rel:c[12],
}));
// fix: core array uses positional content-type at [13]; normalize ctype
rows.forEach(r=>{ if(r['Content Type'] && r['Content Type'].length>40) r['Content Type']='Landing page'; });

/* =========================================================================
   2) WORKOUT PROGRAM DATABASE  (base programs × day-splits × goal/audience)
   ========================================================================= */
const programs = [
  {n:'Push Pull Legs', s:'push-pull-legs', t:'split', days:[3,4,5,6], v:5},
  {n:'Upper Lower Split', s:'upper-lower', t:'split', days:[2,3,4,5], v:5},
  {n:'Full Body Workout', s:'full-body-workout', t:'split', days:[2,3,4], v:5},
  {n:'Arnold Split', s:'arnold-split', t:'split', days:[5,6], v:4},
  {n:'Bro Split', s:'bro-split', t:'split', days:[5], v:3},
  {n:'PHUL Workout', s:'phul-workout', t:'split', days:[4], v:3},
  {n:'PHAT Workout', s:'phat-workout', t:'split', days:[5], v:3},
  {n:'StrongLifts 5x5', s:'5x5-workout', t:'strength', days:[3], v:5},
  {n:'Starting Strength', s:'starting-strength', t:'strength', days:[3], v:4},
  {n:'5/3/1', s:'531-workout', t:'strength', days:[3,4], v:4},
  {n:'nSuns 531 LP', s:'nsuns-531', t:'strength', days:[4,5,6], v:3},
  {n:'GZCLP', s:'gzclp', t:'strength', days:[3,4], v:3},
  {n:'Madcow 5x5', s:'madcow-5x5', t:'strength', days:[3], v:2},
  {n:'Texas Method', s:'texas-method', t:'strength', days:[3], v:2},
  {n:'GreySkull LP', s:'greyskull-lp', t:'strength', days:[3], v:2},
  {n:'Powerbuilding Program', s:'powerbuilding-program', t:'hybrid', days:[4,5,6], v:3},
  {n:'Powerlifting Program', s:'powerlifting-program', t:'powerlifting', days:[3,4,5], v:3},
  {n:'Bodybuilding Program', s:'bodybuilding-program', t:'bodybuilding', days:[4,5,6], v:3},
  {n:'Calisthenics Workout Plan', s:'calisthenics-workout-plan', t:'calisthenics', days:[3,4,5], v:4},
  {n:'Bodyweight Workout Plan', s:'bodyweight-workout-plan', t:'calisthenics', days:[3,4,5], v:4},
  {n:'Dumbbell Only Workout', s:'dumbbell-only-workout', t:'equipment', days:[3,4,5], v:4},
  {n:'Home Workout Plan', s:'home-workout-plan', t:'equipment', days:[3,4,5], v:5},
  {n:'Hybrid Athlete Program', s:'hybrid-athlete-program', t:'hybrid', days:[4,5,6], v:3},
];
const goalMods = [
  {suf:'for-beginners', label:'for Beginners', aud:'Beginners'},
  {suf:'for-women', label:'for Women', aud:'Women'},
  {suf:'for-men', label:'for Men', aud:'Men'},
  {suf:'for-fat-loss', label:'for Fat Loss', aud:'Cutters'},
  {suf:'for-muscle-gain', label:'for Muscle Gain', aud:'Bulkers'},
  {suf:'for-mass', label:'for Mass', aud:'Bulkers'},
  {suf:'for-strength', label:'for Strength', aud:'Strength athletes'},
  {suf:'at-home', label:'at Home', aud:'Home gym'},
  {suf:'with-dumbbells', label:'with Dumbbells', aud:'Minimal equipment'},
  {suf:'intermediate', label:'(Intermediate)', aud:'Intermediate'},
  {suf:'advanced', label:'(Advanced)', aud:'Advanced'},
  {suf:'pdf', label:'PDF', aud:'All'},
];
for (const p of programs) {
  // base
  add({cat:'Programs',parent:'/programs',sub:p.t,name:p.n+' Workout',slug:`/programs/${p.s}`,
    intent:'Informational',aud:'All lifters',funnel:'ToFu',prio:p.v>=4?'P0':'P1',diff:'Medium',vol:p.v,
    rev:'Medium',links:`/programs;/program-generator;/workout-tracker;/exercises`,rel:`/programs/${p.s}-3-day;/program-generator`,
    ctype:'Program guide (+ free in-app version)',prog:'Yes-High',aio:'High',cta:'Use program → signup',phase:p.v>=4?1:2});
  // day variants
  for (const d of p.days) add({cat:'Programs',parent:`/programs/${p.s}`,sub:'Day split',name:`${p.n} ${d} Day Split`,
    slug:`/programs/${p.s}-${d}-day`,intent:'Informational',aud:'All lifters',funnel:'ToFu',prio:'P1',diff:'Medium',
    vol:Math.max(2,p.v-1),rev:'Medium',links:`/programs/${p.s};/program-generator`,rel:`/programs/${p.s}`,
    ctype:'Programmatic program page',prog:'Yes-High',aio:'High',cta:'Use program → signup',phase:p.v>=4?2:3});
  // goal/audience variants (apply a sensible subset by program type)
  const mods = p.t==='strength'||p.t==='powerlifting' ? goalMods.filter(m=>['for-beginners','for-women','for-strength','intermediate','advanced','pdf'].includes(m.suf))
            : goalMods.filter(m=>m.suf!=='for-strength');
  for (const m of mods) add({cat:'Programs',parent:`/programs/${p.s}`,sub:'Goal/Audience',name:`${p.n} ${m.label}`,
    slug:`/programs/${p.s}-${m.suf}`,intent:'Informational',aud:m.aud,funnel:'ToFu',prio:'P2',diff:'Medium',
    vol:Math.max(1,p.v-2),rev:'Medium',links:`/programs/${p.s};/program-generator;/workout-tracker`,rel:`/programs/${p.s}`,
    ctype:'Programmatic program page',prog:'Yes-High',aio:'Medium',cta:'Use program → signup',phase:3});
}
// program category hubs
[['Beginner Workout Programs','beginner','for-beginners',5],['Powerlifting Programs','powerlifting','powerlifting',4],
 ['Bodybuilding Programs','bodybuilding','bodybuilding',4],['Calisthenics Programs','calisthenics','calisthenics',4],
 ['Home Workout Programs','home','equipment',5],['Women’s Workout Programs','women','women',4],
 ['Strength Training Programs','strength','strength',4],['Hybrid Training Programs','hybrid','hybrid',3]]
 .forEach(([n,s,sub,v])=>add({cat:'Programs',parent:'/programs',sub:'Category hub',name:n,slug:`/programs/category/${s}`,
   intent:'Informational',aud:'Segment',funnel:'ToFu',prio:'P1',diff:'Medium',vol:v,rev:'Medium',
   links:'/programs;/program-generator',rel:'/programs',ctype:'Category hub / listicle',prog:'Yes',aio:'Medium',cta:'Signup',phase:2}));

/* =========================================================================
   3) EXERCISE DATABASE  (269 exercises × 7 page-types + muscle/equipment hubs)
   ========================================================================= */
const exPageTypes = [
  {suf:'', label:'', ctype:'Exercise guide (main, logger embedded)', aio:'High', vbump:0, intent:'Informational'},
  {suf:'/how-to', label:': How To & Form', ctype:'Programmatic — form guide', aio:'High', vbump:-1, intent:'Informational'},
  {suf:'/muscles-worked', label:': Muscles Worked', ctype:'Programmatic — muscles worked', aio:'High', vbump:-1, intent:'Informational'},
  {suf:'/alternatives', label:' Alternatives', ctype:'Programmatic — alternatives', aio:'Medium', vbump:-1, intent:'Informational'},
  {suf:'/variations', label:' Variations', ctype:'Programmatic — variations', aio:'Medium', vbump:-2, intent:'Informational'},
  {suf:'/mistakes', label:': Common Mistakes', ctype:'Programmatic — mistakes', aio:'Medium', vbump:-2, intent:'Informational'},
  {suf:'/benefits', label:': Benefits', ctype:'Programmatic — benefits', aio:'Medium', vbump:-2, intent:'Informational'},
];
for (const ex of exercises) {
  for (const t of exPageTypes) {
    add({cat:'Exercises',parent:'/exercises',sub:ex.muscleGroup,name:`${ex.name}${t.label}`,
      slug:`/exercises/${ex.slug}${t.suf}`,intent:t.intent,aud:`${ex.muscleGroup} trainers`,funnel:'ToFu',
      prio: ex.popularity>=4 && t.suf===''?'P0':(ex.popularity>=3?'P1':'P2'),
      diff: ex.popularity>=4?'High':'Low', vol: Math.max(1, ex.popularity + t.vbump),
      rev:'Low-Medium', links:`/exercises/muscle/${ex.muscleGroup.toLowerCase()};/exercises/equipment/${ex.equipment.toLowerCase().replace(/ /g,'-')};/workout-tracker`,
      rel:`/exercises/${ex.slug};/exercises/${ex.slug}/alternatives`, ctype:t.ctype,
      prog:'Yes-High', aio:t.aio, cta:'Add to workout → signup', phase: ex.popularity>=4?(t.suf===''?1:2):(ex.popularity>=3?2:3)});
  }
}
// muscle-group hubs + "best [muscle] exercises" listicles
const muscleGroups = [...new Set(exercises.map(e=>e.muscleGroup))];
for (const mg of muscleGroups) {
  const slug = mg.toLowerCase().replace(/ /g,'-');
  add({cat:'Exercises',parent:'/exercises',sub:'Muscle hub',name:`${mg} Exercises`,slug:`/exercises/muscle/${slug}`,
    intent:'Informational',aud:`${mg} trainers`,funnel:'ToFu',prio:'P1',diff:'Medium',vol:4,rev:'Low-Medium',
    links:'/exercises;/workout-tracker',rel:`/exercises/best-${slug}-exercises`,ctype:'Muscle hub (filterable)',prog:'Yes-High',aio:'High',cta:'Signup',phase:2});
  add({cat:'Exercises',parent:'/exercises',sub:'Listicle',name:`Best ${mg} Exercises`,slug:`/exercises/best-${slug}-exercises`,
    intent:'Informational',aud:`${mg} trainers`,funnel:'ToFu',prio:'P1',diff:'Medium',vol:4,rev:'Low-Medium',
    links:`/exercises/muscle/${slug}`,rel:'/exercises',ctype:'Listicle (programmatic)',prog:'Yes',aio:'High',cta:'Signup',phase:2});
}
// equipment hubs
const equipTypes = [...new Set(exercises.map(e=>e.equipment))];
for (const eq of equipTypes) {
  const slug = eq.toLowerCase().replace(/ /g,'-');
  add({cat:'Exercises',parent:'/exercises',sub:'Equipment hub',name:`${eq} Exercises`,slug:`/exercises/equipment/${slug}`,
    intent:'Informational',aud:`${eq} users`,funnel:'ToFu',prio:'P2',diff:'Medium',vol:3,rev:'Low',
    links:'/exercises',rel:'/programs/dumbbell-only-workout',ctype:'Equipment hub (filterable)',prog:'Yes-High',aio:'Medium',cta:'Signup',phase:3});
}

/* =========================================================================
   4) TOOLS & CALCULATORS  (interactive = ranks AND converts in-browser)
   ========================================================================= */
const tools = [
  ['TDEE Calculator','tdee-calculator','Nutrition',5,'High'],['Calorie Calculator','calorie-calculator','Nutrition',5,'High'],
  ['Macro Calculator','macro-calculator','Nutrition',5,'High'],['Protein Intake Calculator','protein-calculator','Nutrition',4,'High'],
  ['BMR Calculator','bmr-calculator','Nutrition',5,'Medium'],['Body Fat Calculator','body-fat-calculator','Body',4,'Medium'],
  ['BMI Calculator','bmi-calculator','Body',5,'Low'],['Lean Body Mass Calculator','lean-body-mass-calculator','Body',3,'Low'],
  ['FFMI Calculator','ffmi-calculator','Body',3,'Medium'],['Ideal Weight Calculator','ideal-weight-calculator','Body',3,'Low'],
  ['Calories Burned Calculator','calories-burned-calculator','Cardio',4,'Medium'],['Water Intake Calculator','water-intake-calculator','Nutrition',4,'Low'],
  ['1RM Calculator','1rm-calculator','Strength',5,'High'],['Bench Press Calculator','bench-press-calculator','Strength',4,'High'],
  ['Squat 1RM Calculator','squat-1rm-calculator','Strength',3,'High'],['Deadlift 1RM Calculator','deadlift-1rm-calculator','Strength',3,'High'],
  ['Wilks Calculator','wilks-calculator','Powerlifting',3,'Medium'],['DOTS Calculator','dots-calculator','Powerlifting',3,'Medium'],
  ['IPF GL Points Calculator','ipf-gl-points-calculator','Powerlifting',2,'Medium'],['Plate Calculator','plate-calculator','Strength',3,'Medium'],
  ['RPE Calculator','rpe-calculator','Strength',3,'Medium'],['Strength Standards Calculator','strength-standards','Strength',4,'High'],
  ['Rep Max Calculator','rep-max-calculator','Strength',3,'Medium'],['Warmup Set Calculator','warmup-calculator','Strength',2,'Low'],
  ['Workout Split Generator','workout-split-generator','Programs',4,'High'],['Program Generator','program-generator','Programs',4,'High'],
  ['5/3/1 Calculator','531-calculator','Programs',3,'High'],['nSuns Spreadsheet/Generator','nsuns-generator','Programs',3,'High'],
  ['GZCLP Generator','gzclp-generator','Programs',2,'High'],['Workout Builder','workout-builder','Programs',4,'High'],
  ['Meal Planner','meal-planner','Nutrition',4,'High'],['Calorie Deficit Calculator','calorie-deficit-calculator','Nutrition',4,'Medium'],
  ['Bulking Calculator','bulking-calorie-calculator','Nutrition',3,'Medium'],['Cutting Calculator','cutting-calorie-calculator','Nutrition',3,'Medium'],
  ['Creatine Dosage Calculator','creatine-calculator','Supplements',3,'Medium'],['Caffeine Calculator','caffeine-calculator','Supplements',2,'Low'],
  ['Heart Rate Zone Calculator','heart-rate-zone-calculator','Cardio',3,'Low'],['VO2 Max Calculator','vo2-max-calculator','Cardio',3,'Low'],
  ['Running Pace Calculator','running-pace-calculator','Cardio',4,'Low'],['Steps to Calories Calculator','steps-to-calories-calculator','Cardio',3,'Low'],
  ['Wrist Size / Frame Calculator','body-frame-calculator','Body',2,'Low'],['Grip Strength Standards','grip-strength-standards','Strength',2,'Low'],
  ['One Rep Max Percentage Chart','1rm-percentage-chart','Strength',3,'Medium'],['Plate Loading Chart','plate-loading-chart','Strength',2,'Low'],
  ['Pull-up Progression Tool','pullup-progression','Calisthenics',3,'Medium'],['Push-up Test Calculator','pushup-test-calculator','Calisthenics',2,'Low'],
  ['Strength Level Calculator','strength-level-calculator','Strength',4,'High'],['PPL Generator','ppl-generator','Programs',3,'High'],
  ['Upper Lower Generator','upper-lower-generator','Programs',2,'Medium'],['Volume Landmark Calculator (MEV/MAV/MRV)','volume-landmark-calculator','Programs',2,'Medium'],
  ['e1RM / Estimated 1RM Tracker','e1rm-calculator','Strength',2,'Medium'],['Calories to Maintain Weight Calculator','maintenance-calorie-calculator','Nutrition',3,'Medium'],
];
for (const [n,s,sub,v,rev] of tools) add({cat:'Tools',parent:'/tools',sub,name:n,slug:`/tools/${s}`,
  intent:'Informational/Transactional',aud:'All',funnel:'ToFu',prio:v>=4?'P0':'P1',diff:'Medium',vol:v,rev,
  links:'/tools;/nutrition-tracker;/workout-tracker',rel:'/tools',ctype:'Interactive calculator/tool',
  prog:'Partial',aio:'High',cta:'Free tool → signup',phase:v>=4?1:2});

/* =========================================================================
   5) GLOSSARY  (549 definition pages + domain hubs)  — strong AI-Overview play
   ========================================================================= */
for (const g of glossary) add({cat:'Glossary',parent:'/glossary',sub:g.domain,name:`What is ${g.term}?`,
  slug:`/glossary/${g.slug}`,intent:'Informational',aud:'Beginners/learners',funnel:'ToFu',
  prio:g.searchDemand>=4?'P1':'P2',diff:'Low',vol:g.searchDemand,rev:'Low',
  links:'/glossary;/exercises;/blog',rel:'/glossary',ctype:'Glossary definition (schema)',
  prog:'Yes-High',aio:'High',cta:'Email capture / signup',phase:g.searchDemand>=4?2:3});
const gDomains = [...new Set(glossary.map(g=>g.domain))];
for (const d of gDomains) add({cat:'Glossary',parent:'/glossary',sub:'Domain hub',name:`${d} Terms`,
  slug:`/glossary/category/${d.toLowerCase().replace(/ /g,'-')}`,intent:'Informational',aud:'Learners',funnel:'ToFu',
  prio:'P2',diff:'Low',vol:2,rev:'Low',links:'/glossary',rel:'/glossary',ctype:'Glossary hub',prog:'Yes',aio:'Medium',cta:'Email capture',phase:3});

/* =========================================================================
   6) COMPARISON / "ALTERNATIVE" PAGES  (BoFu — highest conversion intent)
   ========================================================================= */
const competitors = ['Hevy','Strong','Fitbod','Boostcamp','Caliber','JEFIT','Alpha Progression','Liftosaur','StrongLifts','TrainHeroic','Trainerize','Gravl'];
const cslug = s => s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
// Fitness OS vs [competitor]
for (const c of competitors) add({cat:'Compare',parent:'/compare',sub:'Branded vs',name:`Fitness OS vs ${c}`,
  slug:`/compare/fitness-os-vs-${cslug(c)}`,intent:'Commercial','aud':'App shoppers',funnel:'BoFu',prio:'P0',diff:'Medium',
  vol: ['Hevy','Strong','Fitbod'].includes(c)?4:3,rev:'Very High',links:'/compare;/pricing;/features',rel:'/compare',
  ctype:'Comparison page (table)',prog:'Yes',aio:'High',cta:'Signup',phase:1});
// [competitor] alternative + free alternative
for (const c of competitors) { for (const pre of ['','Free ']) add({cat:'Compare',parent:'/compare',sub:'Alternative',
  name:`${pre}${c} Alternative`,slug:`/compare/${pre?'free-':''}${cslug(c)}-alternative`,intent:'Commercial',aud:'Switchers',
  funnel:'BoFu',prio:'P1',diff:'Medium',vol:['Hevy','Strong','Fitbod'].includes(c)?3:2,rev:'Very High',
  links:'/compare;/import-from-'+cslug(c)+';/pricing',rel:'/compare',ctype:'Alternative page',prog:'Yes',aio:'Medium',cta:'Signup',phase:2}); }
// competitor vs competitor (top pairs)
const topC = ['Hevy','Strong','Fitbod','Boostcamp','JEFIT','Alpha Progression','StrongLifts','Caliber'];
for (let i=0;i<topC.length;i++) for (let j=i+1;j<topC.length;j++) add({cat:'Compare',parent:'/compare',sub:'X vs Y',
  name:`${topC[i]} vs ${topC[j]}`,slug:`/compare/${cslug(topC[i])}-vs-${cslug(topC[j])}`,intent:'Commercial',aud:'App shoppers',
  funnel:'BoFu',prio:'P2',diff:'Medium',vol:2,rev:'High',links:'/compare;/compare/fitness-os-vs-'+cslug(topC[i]),rel:'/compare',
  ctype:'Comparison page',prog:'Yes-High',aio:'High',cta:'Signup',phase:3});
// "best [X] apps" listicles
const bestLists = ['Best Workout Tracker Apps','Best Workout Apps','Best Fitness Apps','Best Gym Log Apps','Best Free Workout Apps',
  'Best Workout Apps for Beginners','Best Workout Apps for Women','Best Bodybuilding Apps','Best Powerlifting Apps','Best Home Workout Apps',
  'Best Apps for Progressive Overload','Best Strength Training Apps','Best Workout Apps for Apple Watch','Best Calisthenics Apps',
  'Best Nutrition Tracking Apps','Best Macro Tracking Apps','Best AI Workout Apps','Best Workout Apps for iPhone','Best Workout Apps for Android'];
for (const b of bestLists) add({cat:'Compare',parent:'/compare',sub:'Best-of listicle',name:b,slug:`/compare/${cslug(b)}`,
  intent:'Commercial',aud:'App shoppers',funnel:'BoFu',prio:'P1',diff:'High',vol:4,rev:'Very High',links:'/compare;/pricing',
  rel:'/compare',ctype:'Listicle (we rank #1, honest)',prog:'Yes',aio:'High',cta:'Signup',phase:2});

/* =========================================================================
   7) BLOG TOPICAL MAP  (pillars + cluster/supporting articles)
   ========================================================================= */
const blog = {
  'Muscle Building': ['How to Build Muscle','Hypertrophy Training Guide','Progressive Overload Explained','How Many Sets Per Muscle Per Week','Best Rep Range for Muscle Growth','Mind-Muscle Connection','Bulking Guide','Lean Bulk vs Dirty Bulk','How Long to Build Muscle','Muscle Building for Skinny Guys','Time Under Tension','Training to Failure'],
  'Fat Loss': ['How to Lose Fat','Calorie Deficit Explained','Best Cardio for Fat Loss','HIIT vs LISS','How to Cut Without Losing Muscle','Stubborn Belly Fat','Body Recomposition','Reverse Dieting','How Fast Should You Lose Weight','Fasted Cardio'],
  'Nutrition': ['Macros Explained','How Much Protein Per Day','Best Protein Sources','Meal Prep Guide','Carb Cycling','Intermittent Fasting','Pre Workout Nutrition','Post Workout Nutrition','TDEE Explained','Counting Calories vs Macros','High Protein Foods','Bulking Meal Plan'],
  'Supplements': ['Creatine Guide','Whey Protein Guide','Pre Workout Guide','BCAA: Worth It?','Best Supplements for Muscle Gain','Caffeine and Performance','Beta-Alanine','Citrulline Malate','Vitamin D and Lifting','Fish Oil for Athletes'],
  'Recovery': ['How to Recover Faster','DOMS Explained','Deload Weeks','Active Recovery','Stretching vs Mobility','Foam Rolling','Rest Days Explained','Overtraining Signs','Sauna and Recovery','Ice Baths'],
  'Sleep': ['Sleep and Muscle Growth','How Much Sleep for Lifters','Sleep Hygiene','Naps and Performance','Sleep and Fat Loss'],
  'Workout Programs': ['Best Workout Split','PPL vs Upper Lower','How Many Days to Train','3 Day Split Guide','4 Day Split Guide','5 Day Split Guide','Beginner Workout Routine','How to Build Your Own Program','Periodization Explained','Linear vs Undulating Periodization'],
  'Exercise Guides': ['Compound vs Isolation Exercises','Best Compound Lifts','Squat Form Guide','Deadlift Form Guide','Bench Press Form Guide','Overhead Press Guide','Pull-up Progression','How to Do Your First Pull-up','Grip Strength Training','Unilateral Training'],
  'Gym Equipment': ['Barbell vs Dumbbell','Best Home Gym Equipment','Power Rack Buying Guide','Adjustable Dumbbells Guide','Lifting Belt: When to Use','Lifting Straps Guide','Best Lifting Shoes','Knee Sleeves vs Wraps'],
  'Home Gym': ['How to Build a Home Gym','Home Gym on a Budget','Garage Gym Setup','Minimalist Home Gym','Apartment-Friendly Workouts','Best Compact Equipment'],
  'Powerlifting': ['Powerlifting for Beginners','How to Increase Your Squat','How to Increase Your Bench','How to Increase Your Deadlift','Powerlifting vs Bodybuilding','Peaking for a Meet','Powerlifting Accessory Work','Sumo vs Conventional Deadlift'],
  'Bodybuilding': ['Bodybuilding for Beginners','Posing Guide','Lagging Body Parts','Pre-Contest Prep','Bodybuilding Diet','Symmetry and Proportion','Volume Landmarks (MV/MEV/MAV/MRV)'],
  'Calisthenics': ['Calisthenics for Beginners','Muscle-up Progression','Handstand Progression','Planche Progression','Front Lever Progression','Calisthenics vs Weights','Weighted Calisthenics'],
  'Running': ['Running for Lifters','How to Run and Lift','Couch to 5K','Zone 2 Training','Running and Muscle Loss'],
  'Hybrid Training': ['Hybrid Athlete Training','Concurrent Training (Interference Effect)','Strength and Endurance Programming','CrossFit for Strength'],
  'Fitness Technology': ['Best Fitness Trackers','Best Smart Scales','Heart Rate Monitors Guide','Whoop vs Oura','How Accurate Are Calorie Trackers'],
  'Fitness Apps': ['Best Workout Apps Guide','How to Track Workouts','Spreadsheet vs App for Lifting','Why Track Progressive Overload','Best Free Fitness Apps'],
  'Wearables': ['Apple Watch for Lifting','Garmin for Strength Training','Best Wearables for Gym','Wearables and Recovery'],
  'Health Optimization': ['Testosterone and Lifting','Stress and Muscle Growth','Cortisol and Fat Loss','Longevity and Strength Training','Metabolic Health for Lifters'],
};
for (const [cluster, arts] of Object.entries(blog)) {
  const cslg = cslug(cluster);
  add({cat:'Blog',parent:'/blog',sub:cluster,name:`${cluster} (Pillar)`,slug:`/blog/${cslg}`,intent:'Informational',
    aud:'All',funnel:'ToFu',prio:'P1',diff:'High',vol:4,rev:'Medium',links:'/blog;/programs;/exercises;/tools',
    rel:'/blog',ctype:'Pillar page',prog:'No',aio:'High',cta:'Email capture / signup',phase:1});
  arts.forEach((a,i)=>add({cat:'Blog',parent:`/blog/${cslg}`,sub:cluster,name:a,slug:`/blog/${cslug(a)}`,intent:'Informational',
    aud:'All',funnel:'ToFu',prio:i<3?'P1':'P2',diff:'Medium',vol:3,rev:'Low-Medium',
    links:`/blog/${cslg};/tools;/programs`,rel:`/blog/${cslg}`,ctype:'Cluster / supporting article',prog:'No',aio:'High',
    cta:'Email capture / signup',phase:i<4?2:3}));
}

/* =========================================================================
   8) DIRECTORIES  (link-magnet + partnership engines — influencers/gyms/coaches)
   ========================================================================= */
const geos = ['USA','India','UK','Canada','Australia','Germany','UAE'];
const cities = ['New York','Los Angeles','Chicago','Houston','Miami','London','Manchester','Toronto','Sydney','Melbourne',
  'Delhi','Mumbai','Bangalore','Hyderabad','Pune','Chennai','Dubai','Singapore','Berlin','Dublin'];
// Influencers: niche × geo  + platform listicles
const infNiches = ['Fitness','Bodybuilding','Powerlifting','Calisthenics','Female Fitness','CrossFit','Weight Loss','Running','Hybrid'];
add({cat:'Directory',parent:'/directory',sub:'Influencers hub',name:'Top Fitness Influencers',slug:'/influencers',
  intent:'Informational',aud:'Researchers/brands',funnel:'ToFu',prio:'P2',diff:'Medium',vol:4,rev:'Medium',
  links:'/directory',rel:'/influencers',ctype:'Directory hub',prog:'Yes-High',aio:'Medium',cta:'Partnership lead / email',phase:3});
for (const n of infNiches) for (const g of geos) add({cat:'Directory',parent:'/influencers',sub:'Influencers',
  name:`Top ${n} Influencers in ${g}`,slug:`/influencers/${cslug(n)}/${cslug(g)}`,intent:'Informational',aud:'Researchers/brands',
  funnel:'ToFu',prio:'P3',diff:'Medium',vol:2,rev:'Medium',links:'/influencers',rel:'/influencers',
  ctype:'Directory (Name/Platform/Followers/Niche/Contact)',prog:'Yes-High',aio:'Low',cta:'Partnership lead',phase:4});
for (const p of ['YouTubers','Instagram Accounts','TikTok Creators','Coaches']) add({cat:'Directory',parent:'/influencers',sub:'Platform listicle',
  name:`Top Fitness ${p}`,slug:`/influencers/top-fitness-${cslug(p)}`,intent:'Informational',aud:'Researchers',funnel:'ToFu',
  prio:'P2',diff:'Medium',vol:3,rev:'Medium',links:'/influencers',rel:'/influencers',ctype:'Directory listicle',prog:'Yes',aio:'Low',cta:'Partnership lead',phase:3});
// Gyms: city × type
const gymTypes = ['','Powerlifting ','Bodybuilding ','CrossFit ','24 Hour ','Women’s '];
add({cat:'Directory',parent:'/directory',sub:'Gyms hub',name:'Find a Gym',slug:'/gyms',intent:'Informational',aud:'Gym seekers',
  funnel:'ToFu',prio:'P3',diff:'Medium',vol:4,rev:'Medium',links:'/directory',rel:'/gyms',ctype:'Directory hub',prog:'Yes-High',aio:'Low',cta:'Email capture',phase:4});
for (const c of cities) for (const t of gymTypes) add({cat:'Directory',parent:'/gyms',sub:'Gyms',
  name:`Best ${t}Gyms in ${c}`,slug:`/gyms/${cslug(c)}${t?'/'+cslug(t.trim()):''}`,intent:'Informational',aud:'Gym seekers',
  funnel:'ToFu',prio:'P3',diff:'Medium',vol: t===''?3:2,rev:'Medium',links:'/gyms',rel:'/gyms',
  ctype:'City directory (Name/Location/Rating/Hours)',prog:'Yes-High',aio:'Low',cta:'Email capture',phase:t===''?4:5});
// Coaches: niche (+ online / city sample)
const coachNiches = ['Online','Strength','Bodybuilding','Powerlifting','Fat Loss','Nutrition','Calisthenics','Women’s','Beginner'];
add({cat:'Directory',parent:'/directory',sub:'Coaches hub',name:'Find a Coach',slug:'/coaches',intent:'Commercial',aud:'Coaching seekers',
  funnel:'MoFu',prio:'P2',diff:'Medium',vol:3,rev:'High',links:'/directory;/coaching',rel:'/coaches',ctype:'Directory hub',prog:'Yes-High',aio:'Low',cta:'Partnership lead / Upgrade',phase:3});
for (const n of coachNiches) add({cat:'Directory',parent:'/coaches',sub:'Coaches',name:`Best ${n} Coaches`,
  slug:`/coaches/${cslug(n)}`,intent:'Commercial',aud:'Coaching seekers',funnel:'MoFu',prio:'P3',diff:'Medium',vol:2,rev:'High',
  links:'/coaches;/coaching',rel:'/coaches',ctype:'Coach directory',prog:'Yes',aio:'Low',cta:'Partnership lead',phase:4});

/* =========================================================================
   9) COMMUNITY / UGC  (retention + UGC-driven SEO + viral loops)
   ========================================================================= */
const community = [
  ['Challenges','/community/challenges','30-Day Fitness Challenge',4,'Community join'],
  ['Challenges','/community/challenges/75-hard','75 Hard Challenge Tracker',4,'Signup'],
  ['Challenges','/community/challenges/30-day-push-up','30-Day Push-up Challenge',3,'Signup'],
  ['Challenges','/community/challenges/100-rep','100 Rep Challenge',2,'Signup'],
  ['Transformations','/community/transformations','Transformations',3,'Signup'],
  ['Success Stories','/community/success-stories','Success Stories',2,'Signup'],
  ['Workout Logs','/community/logs','Public Workout Logs',3,'Community join'],
  ['Leaderboards','/community/leaderboards','Community Leaderboards',3,'Community join'],
  ['Leaderboards','/community/leaderboards/bench-press','Bench Press Leaderboard',3,'Signup'],
  ['Leaderboards','/community/leaderboards/squat','Squat Leaderboard',3,'Signup'],
  ['Leaderboards','/community/leaderboards/deadlift','Deadlift Leaderboard',3,'Signup'],
  ['Strength Rankings','/community/strength-rankings','Strength Standards & Rankings',4,'Signup'],
  ['PR Leaderboards','/community/pr-leaderboards','PR Leaderboards',3,'Signup'],
  ['Achievements','/community/achievements','Fitness Achievements & Badges',2,'Community join'],
  ['Squads','/community/squads','Squads / Groups',2,'Community join'],
];
for (const [sub,slug,name,v,cta] of community) add({cat:'Community',parent:'/community',sub,name,slug,
  intent:'Informational',aud:'Social lifters',funnel:'ToFu',prio:'P2',diff:'Medium',vol:v,rev:'Medium',
  links:'/community;/workout-tracker',rel:'/community',ctype:'Community / UGC (programmatic)',prog:'Yes',aio:'Medium',cta,phase:v>=4?2:3});

/* =========================================================================
   10) SUPPLEMENT BRANDS  (buyer-guide / brand-comparison — affiliate + links)
   ========================================================================= */
add({cat:'Supplements',parent:'/supplements',sub:'Hub',name:'Best Supplement Brands',slug:'/supplements',
  intent:'Commercial',aud:'Supplement buyers',funnel:'MoFu',prio:'P2',diff:'High',vol:4,rev:'High',
  links:'/supplements/creatine;/supplements/whey-protein;/blog/supplements',rel:'/supplements',
  ctype:'Buyer-guide hub',prog:'Yes',aio:'Medium',cta:'Affiliate / email capture',phase:3});
const supps = [['Creatine',5],['Whey Protein',5],['Protein Powder',5],['Pre-Workout',4],['Mass Gainer',3],
  ['BCAA',3],['Casein Protein',2],['Vegan Protein',3],['Multivitamin',3],['Fish Oil',3],['Ashwagandha',4],
  ['Electrolytes',3],['Greens Powder',3],['EAA',2],['Beta-Alanine',2],['Citrulline Malate',2],['Collagen',3],['ZMA',1]];
for (const [n,v] of supps) add({cat:'Supplements',parent:'/supplements',sub:'Buyer guide',name:`Best ${n} Brands`,
  slug:`/supplements/${cslug(n)}`,intent:'Commercial',aud:'Supplement buyers',funnel:'MoFu',prio:'P2',diff:'High',vol:v,
  rev:'High',links:`/supplements;/blog/supplements;/glossary/${cslug(n)}`,rel:'/supplements',
  ctype:'Buyer guide / brand comparison',prog:'Yes',aio:'Medium',cta:'Affiliate / email capture',phase:v>=4?3:4});

/* =========================================================================
   WRITE CSVs
   ========================================================================= */
const esc = (v) => { v = String(v ?? ''); return /[",\n]/.test(v) ? '"'+v.replace(/"/g,'""')+'"' : v; };
const toCSV = (list) => [COLS.join(','), ...list.map(r => COLS.map(c => esc(r[c])).join(','))].join('\n');

writeFileSync(join(__dir, 'fitness-os-master-sitemap.csv'), toCSV(rows));
const cats = [...new Set(rows.map(r => r['Page Category']))];
const fileFor = { Home:'01-architecture', Product:'01-architecture', Conversion:'01-architecture', Company:'01-architecture', Trust:'01-architecture',
  Programs:'02-programs', Exercises:'03-exercises', Tools:'04-tools', Compare:'05-comparisons', Blog:'06-blog', Glossary:'07-glossary', Directory:'08-directories', Community:'09-community', Supplements:'10-supplements' };
const byFile = {};
for (const r of rows) { const f = fileFor[r['Page Category']] || '99-other'; (byFile[f] ||= []).push(r); }
for (const [f, list] of Object.entries(byFile)) writeFileSync(join(OUT, f + '.csv'), toCSV(list));

/* ---- summary + traffic model ---- */
const countBy = (key) => rows.reduce((m,r)=>(m[r[key]]=(m[r[key]]||0)+1,m),{});
const summary = {
  totalPages: rows.length,
  byCategory: countBy('Page Category'),
  byBuildPhase: countBy('Build Phase'),
  byFunnel: countBy('Funnel Stage'),
  programmaticPages: rows.filter(r=>/Yes/.test(r['Programmatic SEO Potential'])).length,
  highAIO: rows.filter(r=>r['AI Overview Potential']==='High').length,
  files: { master:'fitness-os-master-sitemap.csv', perCategory: Object.keys(byFile).map(f=>'out/'+f+'.csv') },
  fullProgrammaticCeiling: {
    note: 'Seed rows are a representative + finite-set build; programmatic types scale far higher at maturity.',
    exercises: 'core list 269 × 7 page-types = ~1.9k now; full DB 800–1,500 exercises × 7 ≈ 5.6k–10.5k',
    glossary: '549 now; full corpus 1,500–2,500',
    programs: '~280 now; with full modifier matrix 600–1,000',
    directories: 'seed sample now; cities×types + niches×geos scales to 5,000–15,000+',
    estimatedMatureTotal: '8,000–25,000 indexable pages',
    matureOrganicTraffic: '800k–1.5M visits/mo (Hevy/M&S scale) — contingent on real per-page utility',
  },
};
writeFileSync(join(__dir, '_summary.json'), JSON.stringify(summary, null, 2));

console.log('Total pages generated:', rows.length);
console.log('By category:', summary.byCategory);
console.log('By build phase:', summary.byBuildPhase);
console.log('Programmatic pages:', summary.programmaticPages, '| High AI-Overview:', summary.highAIO);
