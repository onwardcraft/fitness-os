#!/usr/bin/env python3
"""Insert a contextual NextSteps block into dead-end product pages.

Every target is validated against the built site first, so this can never
introduce a broken link.
"""
import os,re,sys,json

PLAN={
 # page slug -> (heading, [(href, title, note), ...])
 "about":("Where to go next",[
   ("/features/","Everything in Nishaana","The full toolkit: logging, scoring, analytics, coaching."),
   ("/progressive-overload/","Progressive overload, automated","How Nishaana turns last session's numbers into today's targets."),
   ("/workout-tracker/","The workout tracker","Log every set, rep and weight in the browser."),
   ("/pricing/","Plans and pricing","Free forever, Pro, and Lifetime compared.")]),
 "import":("Bring your history across",[
   ("/workout-tracker/","Where your data lands","Your imported history feeds previous-session targets immediately."),
   ("/web-app/","Train in the browser","No download — your log opens on any device."),
   ("/compare/","Coming from another app?","Honest head-to-head comparisons with the trackers people switch from."),
   ("/pricing/","What it costs","Importing is free. So is the core tracker.")]),
 "workout-tracker":("Where to go next",[
   ("/progressive-overload/","Turn logging into progression","Why the log matters: beating last week, deliberately."),
   ("/analytics/","Read your own numbers","Volume, PRs and e1RM trends over time."),
   ("/programs/","Pick something to run","Programs that fit the tracker out of the box."),
   ("/tools/1rm-calculator/","Estimate your 1RM","Set working weights from a recent top set.")]),
 "progressive-overload":("Where to go next",[
   ("/workout-tracker/","Log the sessions","Progression needs a record of last week to beat."),
   ("/analytics/","Check it's actually working","Trend lines tell you what a single session can't."),
   ("/glossary/progressive-overload/","The concept explained","Definition, worked example and common mistakes."),
   ("/tools/1rm-calculator/","Set your working weights","Percentages from an estimated one-rep max.")]),
 "nutrition-tracker":("Where to go next",[
   ("/tools/tdee-calculator/","Find your maintenance","Estimate daily energy expenditure before setting a target."),
   ("/tools/macro-calculator/","Split it into macros","Protein, carbs and fat from your calorie target."),
   ("/glossary/tdee/","What TDEE actually means","And why the number is an estimate, not a rule."),
   ("/recovery-tracker/","Recovery and food","Sleep, steps and intake read together.")]),
 "analytics":("Where to go next",[
   ("/progressive-overload/","What the trends are for","Analytics exist to drive the next session's load."),
   ("/workout-tracker/","Where the data comes from","Every chart is built from logged sets."),
   ("/tools/e1rm-calculator/","Estimated 1RM","The metric behind the strength trend line."),
   ("/glossary/training-volume/","Understanding volume","Hard sets, tonnage, and which one to watch.")]),
 "habit-tracker":("Where to go next",[
   ("/recovery-tracker/","Recovery, tracked","Habits and recovery feed the same daily score."),
   ("/sleep-tracker/","Sleep as a habit","The input that moves the score most."),
   ("/workout-tracker/","Training consistency","Sessions logged is the habit that matters most."),
   ("/analytics/","See the streak pay off","Consistency showing up in the trend lines.")]),
 "recovery-tracker":("Where to go next",[
   ("/sleep-tracker/","Sleep tracking","The largest single recovery input."),
   ("/habit-tracker/","Daily habits and score","Turn recovery into something you can actually hold."),
   ("/glossary/deload/","When to deload","Planned drops in load, and how to spot the need."),
   ("/workout-tracker/","Training load","Recovery only means something against what you lifted.")]),
 "sleep-tracker":("Where to go next",[
   ("/recovery-tracker/","The wider recovery picture","Sleep, steps and soreness together."),
   ("/habit-tracker/","Make it consistent","Streaks and the daily 0–100 score."),
   ("/analytics/","Sleep against performance","See rested weeks next to your training trend.")]),
 "web-app":("Where to go next",[
   ("/workout-tracker/","The tracker itself","What you'll actually use between sets."),
   ("/import/","Bring your history","Move your log from a tracker or spreadsheet."),
   ("/features/","Everything included","The full feature set in the browser."),
   ("/pricing/","Free to start","No card, no download.")]),
 "features":("Where to go next",[
   ("/workout-tracker/","Workout tracking","Logging, rest timer, previous-session targets."),
   ("/progressive-overload/","Automatic progression","The feature the rest of it exists to serve."),
   ("/analytics/","Strength analytics","Volume, PRs and e1RM trends."),
   ("/pricing/","What's free, what's Pro","An honest split of the plans.")]),
 "pricing":("Understand what you're getting",[
   ("/features/","The full feature list","Everything across Free and Pro."),
   ("/coaching/","AI coaching (Pro)","A coach that reads your real numbers."),
   ("/progressive-overload/","Adaptive progression","How auto-progression picks your next load."),
   ("/tools/","Free calculators","Over 50 tools, free, no account needed.")]),
 "coaching":("Where to go next",[
   ("/analytics/","The data it reads","Coaching is only as good as the log behind it."),
   ("/progressive-overload/","How it sets your load","Progression rules, applied automatically."),
   ("/workout-tracker/","Start logging","The coach needs sessions before it can advise."),
   ("/pricing/","Pro and Lifetime","Where AI coaching sits in the plans.")]),
 "integrations":("Where to go next",[
   ("/web-app/","The web app","Where integrations surface."),
   ("/import/","Import your history","Move data in from another tracker."),
   ("/apple-watch-app/","On your wrist","What's available today, and what isn't."),
   ("/workout-tracker/","The tracker","Where imported and synced data lands.")]),
 "android-app":("Where to go next",[
   ("/web-app/","Use it in the browser today","The full app, installable to your home screen."),
   ("/workout-tracker/","The workout tracker","What you'll use between sets."),
   ("/features/","Everything included","The full feature set.")]),
 "ios-app":("Where to go next",[
   ("/web-app/","Use it in the browser today","The full app, installable to your home screen."),
   ("/workout-tracker/","The workout tracker","What you'll use between sets."),
   ("/features/","Everything included","The full feature set.")]),
 "apple-watch-app":("Where to go next",[
   ("/web-app/","Use it in the browser today","The full app on any device."),
   ("/workout-tracker/","The workout tracker","Logging on the device you already have."),
   ("/integrations/","What connects today","An honest list of what's live.")]),
}

def esc(t): return t.replace("\\","\\\\").replace("'","\\'")

def main():
    apply="--apply" in sys.argv
    built={ "/"+os.path.relpath(os.path.join(dp,f),"dist")[:-len("index.html")]
            for dp,_,fs in os.walk("dist") for f in fs if f=="index.html" }
    built={re.sub(r"/+","/",u) for u in built}
    done=skip=0
    for slug,(heading,links) in PLAN.items():
        p=f"src/pages/{slug}.astro"
        if not os.path.exists(p): print("  MISSING PAGE",p); continue
        bad=[h for h,_,_ in links if h not in built]
        if bad: print(f"  !! {slug}: unbuilt targets {bad}"); skip+=1; continue
        s=open(p,encoding="utf-8").read()
        if "NextSteps" in s: print(f"  = {slug}: already has NextSteps"); continue
        items=",\n    ".join("{ href: '%s', title: '%s', note: '%s' }"%(h,esc(t),esc(n)) for h,t,n in links)
        block=("  <NextSteps heading='%s' links={[\n    %s,\n  ]} />\n"%(esc(heading),items))
        # insert before </main>
        assert s.count("</main>")==1, slug
        s=s.replace("</main>", block+"  </main>",1)
        # add the import after the last existing component import
        m=list(re.finditer(r"^import .+ from '\.\./components/.+';$",s,re.M))
        assert m, slug
        i=m[-1].end()
        s=s[:i]+"\nimport NextSteps from '../components/NextSteps.astro';"+s[i:]
        if apply: open(p,"w",encoding="utf-8").write(s)
        done+=1; print(f"  + {slug}: {len(links)} links")
    print(f"{'APPLIED' if apply else 'DRY RUN'}: {done} pages updated, {skip} skipped")

if __name__=="__main__": main()
