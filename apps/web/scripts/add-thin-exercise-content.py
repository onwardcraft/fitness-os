#!/usr/bin/env python3
import json
from pathlib import Path

p = Path(__file__).resolve().parents[1] / "src/data/exercises-content.json"
data = json.loads(p.read_text())
author = {"name": "Nishaana", "url": "/about", "sameAs": "https://nishaana.com/about"}


def rec(name, title, desc, answer, steps, mistakes, cues, sets, faqs):
    return {
        "h1": name,
        "titleTag": title[:55],
        "metaDescription": desc[:155],
        "answer": answer,
        "steps": steps,
        "formCues": [{"label": a, "text": b} for a, b in cues],
        "commonMistakes": [{"mistake": a, "fix": b} for a, b in mistakes],
        "setsReps": sets,
        "faq": [{"q": q, "a": a} for q, a in faqs],
        "author": author,
        "datePublished": "2026-08-21",
        "dateModified": "2026-08-21",
    }


new = {
    "box-squat": rec(
        "Box Squat",
        "Box squat: muscles, setup, how to",
        "How to box squat: sit back to a box, pause, stand. Muscles, setup height, common mistakes and programming.",
        "The box squat is a barbell squat to a box or bench. You sit back, pause without bouncing, then stand. It trains the quads, glutes and the skill of staying tight at the bottom. Box height sets the depth.",
        [
            "Set a box behind you so that when you sit, your hip crease is around parallel or slightly above, based on your goal.",
            "Walk the bar out, brace, and push the hips back until you sit fully on the box. Stay tight. Do not collapse.",
            "Pause for a count. Keep the torso angle. Then drive the floor away and stand without bouncing off the box.",
            "Walk in and rerack. If the pause gets sloppy, raise the box or drop the load.",
        ],
        [
            ("Bouncing off the box to stand.", "Treat the pause as part of the lift. If you need the bounce, the load is too heavy."),
            ("Rocking forward onto the toes to get up.", "Sit back, keep the mid-foot, and think 'spread the floor' before you stand."),
            ("Setting the box so high the squat barely happens.", "Use a height you can own. Parallel is the usual starting point."),
        ],
        [("Pause", "Stay braced on the box. A loose sit is a missed rep."), ("Bar path", "The bar should stay over mid-foot on the way up.")],
        [{"goal": "Strength", "sets": "3–5", "reps": "3–5"}, {"goal": "Technique", "sets": "3–4", "reps": "5–8"}],
        [
            ("What is a box squat for?", "It teaches a consistent depth, a tight bottom position, and a dead stop so you cannot bounce out of the hole."),
            ("How high should the box be?", "Most lifters start near parallel. Powerlifters sometimes sit a little high to train a specific competition depth."),
            ("Is a box squat easier than a free squat?", "The pause makes the concentric harder. The box also lets you train a set depth without guessing."),
        ],
    ),
    "box-jump": rec(
        "Box Jump",
        "Box jump: how to, height, muscles",
        "How to box jump: stand, load, jump, land quietly. Height, muscles worked, and how to progress without beating up your shins.",
        "The box jump is a bodyweight plyometric. You jump onto a box and land in a squat stance. It trains hip extension power. Quiet landings matter more than a tall box.",
        [
            "Stand a comfortable step away from a stable box. Feet about hip-width.",
            "Dip the hips and swing the arms, then jump. Aim to land with the whole foot on the box.",
            "Absorb the landing by sitting into a quarter squat. Stand up tall to finish.",
            "Step down. Do not rebound off the box for high-rep sets unless you are specifically training that.",
        ],
        [
            ("Landing in a deep squat because the box is too high.", "Drop the box until you can land quietly around parallel or above."),
            ("Jumping forward instead of up.", "Stand closer. The jump is vertical."),
            ("Fatigue rebound jumps that slap the shins.", "Step down. Stop the set when landings get loud."),
        ],
        [("Quiet", "If you hear a crash, the box is too high or you are tired."), ("Arms", "Swing them to help the hips, then freeze on landing.")],
        [{"goal": "Power", "sets": "3–5", "reps": "3–6"}, {"goal": "Conditioning", "sets": "3–4", "reps": "8–12"}],
        [
            ("What muscles do box jumps work?", "Mainly the quads, glutes and calves, with the whole body bracing on the landing."),
            ("How high should my box jump be?", "High enough that you have to jump, low enough that you land quietly. Most people start at 40–60 cm."),
            ("Are box jumps bad for the knees?", "A quiet landing with a sensible height is fine for healthy knees. Pain means stop and lower the box."),
        ],
    ),
    "pistol-squat": rec(
        "Pistol Squat",
        "Pistol squat: how to, progressions",
        "How to pistol squat: one-leg squat to depth. Progressions, balance, and common mistakes.",
        "The pistol squat is a single-leg squat to full depth with the other leg held out. It trains the quads, glutes and the balance to stay over one foot. Most people need a progression, not a first-week max attempt.",
        [
            "Stand on one foot. Hold a light counterweight or a strap if you cannot balance yet.",
            "Reach the free leg forward and sit the working hip down and back. Keep the heel down.",
            "Go as low as you can without the working heel peeling up, then stand without hopping.",
            "If you cannot hit depth, use a box or a door-frame hold and shrink the help over weeks.",
        ],
        [
            ("Falling onto the heel of the free leg.", "Keep that leg light. The work is on the standing side."),
            ("Knee caving in.", "Think 'knee over mid-foot' and slow the descent."),
            ("Forcing full depth on day one.", "Box pistols first. Depth is earned."),
        ],
        [("Heel", "The standing heel stays down for the whole rep."), ("Torso", "A slight forward lean is fine. Folding in half is not.")],
        [{"goal": "Strength", "sets": "3–4", "reps": "3–6 / leg"}, {"goal": "Control", "sets": "3", "reps": "6–10 / leg"}],
        [
            ("Are pistol squats good for beginners?", "Not as a first squat. Learn a two-leg squat and a split squat first, then box pistols."),
            ("Do I need ankle mobility?", "Yes. If the standing heel lifts, you need more ankle range or a small heel lift, not a smaller squat."),
            ("Barbell or bodyweight?", "Bodyweight first. A goblet hold can actually make balance easier."),
        ],
    ),
    "nordic-hamstring-curl": rec(
        "Nordic Hamstring Curl",
        "Nordic hamstring curl: how to",
        "How to do the Nordic hamstring curl: kneel, lower slowly, catch. Setup, progressions and why the eccentric matters.",
        "The Nordic hamstring curl is a kneeling eccentric. A partner or pad locks your heels, you lower your torso toward the floor using the hamstrings, then catch with the hands or pull back if you can. Slow lowering is the point.",
        [
            "Kneel on a pad. Anchor the heels under a bar, a partner, or a Nordic bench.",
            "Brace the glutes so you do not fold at the hip. Start tall.",
            "Lower the torso as slowly as you can. Catch with the hands when the hamstrings give out.",
            "Push back to the start, or walk the hands in. The win is a slower lower, not a prettier concentric.",
        ],
        [
            ("Hinging at the hips so the hamstrings barely load.", "Keep a straight line from knee to shoulder."),
            ("Dropping the last third.", "Shorten the range or add a band assist until you can control it."),
            ("High-rep bouncing.", "This is a low-rep eccentric. Three clean reps beat ten falls."),
        ],
        [("Slow", "Three seconds down is a decent starting tempo."), ("Glutes", "Squeeze them so the pelvis stays stacked.")],
        [{"goal": "Eccentric strength", "sets": "2–4", "reps": "3–6"}, {"goal": "Assist", "sets": "3", "reps": "5–8 with a band"}],
        [
            ("Do Nordics prevent hamstring tears?", "They are one of the better-studied hamstring exercises for reducing strain risk in running sports. They are not a guarantee."),
            ("Can I do Nordics at home?", "Yes, with a loaded barbell over the heels, a partner, or a door-anchor strap."),
            ("Why do I cramp?", "You are asking the hamstrings to lengthen under load. Cut volume and add a warm-up set."),
        ],
    ),
    "smith-machine-squat": rec(
        "Smith Machine Squat",
        "Smith machine squat: how to, stance",
        "How to squat in a Smith machine: bar path is fixed, so stance and depth do the work. Setup, muscles, mistakes.",
        "The Smith machine squat is a squat on a fixed vertical (or near-vertical) bar path. Your feet usually sit slightly forward of a free-bar squat so the knees and hips can still travel. It trains the quads hard. It does not replace a free squat for balance.",
        [
            "Set the safeties just below your lowest stance. Unrack with the bar on the upper back, not the neck.",
            "Step the feet slightly forward of the bar so you can sit without the knees crashing into the uprights.",
            "Sit down until the hip crease is around parallel, keeping the whole foot down.",
            "Stand and rerack by rotating the hooks. Do not bounce out of the bottom.",
        ],
        [
            ("Standing directly under the bar like a high-bar squat.", "The path is fixed. Move the feet until the knees and hips can share the work."),
            ("No safeties.", "Set them every time. The hooks are not a substitute if you fail mid-rep."),
            ("Treating it as a heavier free squat.", "Loads feel easier. Progress still needs full range and control."),
        ],
        [("Feet", "A little in front of the bar is normal on a Smith."), ("Safeties", "Set them before the working sets, not after a scare.")],
        [{"goal": "Size", "sets": "3–4", "reps": "6–12"}, {"goal": "Strength", "sets": "4", "reps": "4–8"}],
        [
            ("Is a Smith squat as good as a barbell squat?", "It is a useful quad builder. It does less for the balance and trunk work of a free bar."),
            ("Where should my feet go?", "Start with mid-foot under the bar, then step forward a few centimetres if you feel dumped onto the toes."),
            ("Can beginners use it?", "Yes, if the safeties are set and the depth is honest."),
        ],
    ),
    "dumbbell-skull-crusher": rec(
        "Dumbbell Skull Crusher",
        "Dumbbell skull crusher: how to",
        "How to dumbbell skull crusher: lie down, bend the elbows, extend. Form, elbow care, and programming.",
        "The dumbbell skull crusher is a lying triceps extension. You lower the bells toward the forehead or just behind it by bending the elbows, then extend. It isolates the triceps. Elbows stay pointed at the ceiling.",
        [
            "Lie on a bench with a dumbbell in each hand, arms vertical, palms facing each other.",
            "Bend only at the elbows and lower the bells toward the temples or just behind the head.",
            "Stop before the elbows flare wide, then extend back to vertical without slamming lockout.",
            "If the shoulders take over, shorten the range and slow the lower.",
        ],
        [
            ("Turning it into a pullover.", "The upper arms stay still. Only the forearms move."),
            ("Flaring the elbows out to the sides.", "Keep them roughly shoulder-width and pointed up."),
            ("Going so heavy the bells crash toward the face.", "This is a control lift. Drop the load."),
        ],
        [("Upper arms", "Pretend they are stuck in two tubes pointing at the ceiling."), ("Wrists", "Stay straight. Do not let the bells hang off the fingers.")],
        [{"goal": "Size", "sets": "3–4", "reps": "8–12"}, {"goal": "Finisher", "sets": "2–3", "reps": "12–15"}],
        [
            ("Skull crusher or kickback?", "Skull crushers load the long head better through a longer range. Kickbacks are a lighter finisher."),
            ("Straight bar or dumbbells?", "Dumbbells are kinder if one elbow complains. An EZ bar is the usual middle ground."),
            ("Where should the bells travel?", "Toward the forehead or just behind the head. Not down to the chest."),
        ],
    ),
    "jump-rope": rec(
        "Jump Rope",
        "Jump rope: how to, calories, form",
        "How to jump rope with a quiet landing. Rope length, basic bounce, and how to use it for conditioning.",
        "Jump rope is a low-kit cardio skill. You turn a rope and hop just high enough to clear it. Quiet feet and short ground contact beat high bouncing. It taxes calves, timing and conditioning.",
        [
            "Cut or hold the rope so the handles reach about the armpits when you stand on the middle.",
            "Elbows near the ribs. Turn from the wrists, not giant arm circles.",
            "Hop 2–3 cm. Land on the balls of the feet and keep the knees soft.",
            "Misses happen. Reset and keep the next 20 jumps tidy instead of speeding up.",
        ],
        [
            ("Jumping too high.", "The rope only needs a couple of centimetres. Save the calves."),
            ("Turning from the shoulders.", "Quiet elbows. Wrist circles."),
            ("A rope that is far too long.", "Size it. A long rope forces a late jump."),
        ],
        [("Height", "Small hops."), ("Sound", "If you sound like a drumline, you are jumping too high or too stiff.")],
        [{"goal": "Skill", "sets": "5–8", "reps": "30–60s"}, {"goal": "Conditioning", "sets": "8–12", "reps": "30s on / 30s off"}],
        [
            ("Is jump rope good cardio?", "Yes, if you can sustain it. It is also a skill, so the first weeks are coordination more than lungs."),
            ("Does it burn a lot of calories?", "It is a high-turnover movement. Exact calories depend on weight and pace. Treat it as conditioning, not a number chase."),
            ("Hard floor or mat?", "A wooden floor or thin mat is enough. Thick gym mats make the rope catch."),
        ],
    ),
    "jumping-jacks": rec(
        "Jumping Jacks",
        "Jumping jacks: how to, muscles",
        "How to do jumping jacks: jump the feet out as the arms raise. Form, pace, and when to use them as a warm-up.",
        "Jumping jacks are a bodyweight jumping pattern. Feet jump out as the arms raise overhead, then return. They raise heart rate quickly and are usually a warm-up, not a main lift.",
        [
            "Stand tall, arms by the sides.",
            "Jump the feet out to about shoulder-width as the arms travel overhead. Soft knees.",
            "Jump back to the start on the next beat. Land quietly.",
            "Pick a pace you can keep for 30–60 seconds without the arms collapsing.",
        ],
        [
            ("Locking the knees on landing.", "Keep a little bend."),
            ("Shrugging the arms up with no overhead reach.", "Reach long, then come down."),
            ("Going so fast the feet slap.", "Slow down until it is quiet."),
        ],
        [("Quiet", "Land like you are on a kitchen floor at night."), ("Ribs", "Do not fling the low back into extension at the top.")],
        [{"goal": "Warm-up", "sets": "2–3", "reps": "30–45s"}, {"goal": "Conditioning", "sets": "4–6", "reps": "45–60s"}],
        [
            ("Are jumping jacks a real workout?", "They are a useful warm-up and a simple conditioner. They are not a substitute for strength work."),
            ("Do they work the shoulders?", "The arms travel overhead, so the shoulders work a little. The main cost is the legs and lungs."),
            ("What if jumping hurts?", "Step-jacks: step one foot out at a time with the same arm pattern."),
        ],
    ),
    "incline-walking": rec(
        "Incline Walking",
        "Incline walking: treadmill grade, pace",
        "How to incline walk on a treadmill: grade, pace, posture. A low-impact way to accumulate work.",
        "Incline walking is treadmill walking on a grade. A moderate pace at 5–12% grade trains the calves, glutes and lungs without a running impact. Posture matters: you still walk, you do not hang off the rails.",
        [
            "Start flat for a minute, then raise the grade. Most people live in the 5–12% range.",
            "Walk at a pace that lets you speak a sentence. Hands rest lightly or swing. Do not hang on the console.",
            "Stand tall. If you are leaning hard into the grade, it is too steep or too fast.",
            "Drop the grade for the last minute and walk it out.",
        ],
        [
            ("Hanging on the rails so the belt does the work.", "Slow down or drop the grade until you can let go."),
            ("Tiny steps on a huge grade.", "Shorten the grade first, then lengthen the stride."),
            ("Staring at a phone hunched over.", "Look ahead. Let the hips extend."),
        ],
        [("Hands", "Light touch or none."), ("Talk test", "If you cannot speak, it is a run in disguise. Slow down.")],
        [{"goal": "Easy work", "sets": "1", "reps": "20–45 min"}, {"goal": "Hills", "sets": "6–10", "reps": "1–2 min up, 1 min flat"}],
        [
            ("Is 12-3-30 a good workout?", "It is a fine incline walk: 12% grade, 3 mph, 30 minutes. It is not magic. Consistency is."),
            ("Does incline walking build the glutes?", "It loads hip extension more than flat walking. It still will not replace squats or hip thrusts for size."),
            ("Running or incline walking?", "Walk if you want lower impact. Run if you want more speed work. Both can live in a week."),
        ],
    ),
    "elliptical-trainer": rec(
        "Elliptical Trainer",
        "Elliptical trainer: how to use it",
        "How to use an elliptical: posture, resistance, stride. A low-impact cardio option.",
        "The elliptical is a low-impact cardio machine. Pedals follow a fixed loop while the handles move. It trains the legs with less pounding than running. Resistance and posture decide whether it is work or a lean-on-the-rails nap.",
        [
            "Step on and start with light resistance until the stride feels even.",
            "Stand tall. Drive through the whole foot. Use the handles or let the arms hang, but do not drape over them.",
            "Raise resistance until the last minutes of the bout are honest work, still smooth.",
            "Slow down for a minute at the end, then step off the moving pedals with care.",
        ],
        [
            ("Hanging on the rails.", "If you need the rails to stay on, drop the resistance."),
            ("Tiny, choppy steps.", "Let the machine's stride finish. Heel to toe."),
            ("Only going forward at one easy level.", "Mix resistance and, if the machine allows, reverse stride for variety."),
        ],
        [("Torso", "Tall, not folded over the console."), ("Feet", "Keep them heavy in the pedals so you do not tap-dance.")],
        [{"goal": "Easy", "sets": "1", "reps": "20–40 min"}, {"goal": "Intervals", "sets": "8–12", "reps": "1 min hard / 1 min easy"}],
        [
            ("Is the elliptical as good as running?", "It is easier on the joints and still raises heart rate. It transfers less to running skill."),
            ("Forward or reverse?", "Both are fine. Reverse often feels more quad-heavy. Use the one you can keep smooth."),
            ("Do I need the moving handles?", "No. They add a little upper-body work. The legs still do most of it."),
        ],
    ),
    "stair-climber": rec(
        "Stair Climber",
        "Stair climber: how to, posture",
        "How to use a stair climber: whole-foot steps, light hands, steady pace. Form and programming.",
        "The stair climber is a revolving staircase. You step up against a set speed. It loads the quads, glutes and calves. Hanging on the rails turns it into a shrug machine.",
        [
            "Start slow. Whole foot on each step, not just the toes.",
            "Hands rest lightly. If you are pulling yourself up, the speed is too high.",
            "Stand tall. Slight forward lean from the ankles is fine. Folding at the waist is not.",
            "Slow the machine for the last minute, then step off when a step is level with the floor.",
        ],
        [
            ("Hanging off the rails so your feet tap.", "Slow down until the legs carry you."),
            ("Only the toes on the steps.", "Put the whole foot down. The calves will last longer."),
            ("Looking at the floor the whole time.", "Look ahead. Let the hips extend."),
        ],
        [("Hands", "Light. The legs do the climb."), ("Speed", "A pace you could keep for ten minutes is a better start than a sprint.")],
        [{"goal": "Easy", "sets": "1", "reps": "10–25 min"}, {"goal": "Hills", "sets": "6–10", "reps": "45–60s faster, 60s easy"}],
        [
            ("Is a stair climber good for the glutes?", "It loads hip extension. It still will not replace dedicated glute lifts."),
            ("StepMill or stair stepper?", "Same idea: climb without hanging on. Pick the machine you can stand tall on."),
            ("Knees hurt — stop?", "Yes. Shorten the session, slow down, or switch to incline walking."),
        ],
    ),
    "dead-hang": rec(
        "Dead Hang",
        "Dead hang: how to, grip, shoulders",
        "How to dead hang from a bar: grip, shoulder pack, breathing. A simple hang for grip and shoulders.",
        "The dead hang is hanging from a bar with straight arms. It trains grip and lets the shoulders hang in a packed or passive position depending on the goal. It is not a shrug and not a kip.",
        [
            "Take a shoulder-width overhand grip on a pull-up bar you can reach without jumping into a swing.",
            "Leave the arms long. For an active hang, pull the shoulders down away from the ears. For a passive hang, let them rise a little.",
            "Breathe. Legs quiet. Stop before the hands peel off.",
            "Drop onto the feet, or use a box so you are not falling from the bar.",
        ],
        [
            ("Kipping to stay on the bar.", "If you have to kip, the hang is over."),
            ("Shrugging so hard the neck disappears.", "Active hang is 'shoulders in the back pockets', not a neck crunch."),
            ("Gripping a bar that is too thick for your current hands.", "Use a standard bar first."),
        ],
        [("Ribs", "Do not fling into a big arch just to look longer."), ("Hands", "Thumb around the bar unless you have a reason not to.")],
        [{"goal": "Grip", "sets": "3–5", "reps": "20–45s"}, {"goal": "Shoulders", "sets": "3", "reps": "20–30s active hang"}],
        [
            ("Is a dead hang good for the spine?", "A short hang can feel good. It is not spinal decompression therapy. Stop if it hurts."),
            ("Active or passive?", "Active (shoulders down) is the usual strength hang. Passive is a stretch. Do not mix them in one sloppy set."),
            ("Do dead hangs help pull-ups?", "They help you stay on the bar. They do not replace pulling."),
        ],
    ),
    "single-leg-romanian-deadlift": rec(
        "Single-Leg Romanian Deadlift",
        "Single-leg RDL: how to, balance",
        "How to single-leg RDL: hinge on one leg, other leg trails. Setup, balance, and hamstring loading.",
        "The single-leg Romanian deadlift is a one-leg hip hinge. You send the hips back, the free leg trails, and the dumbbell or kettlebell lowers in front of the standing leg. It trains the hamstring and glute on that side and the balance to stay over one foot.",
        [
            "Stand on one foot with a dumbbell in the opposite hand, or one in each hand.",
            "Unlock the standing knee a little. Send the hips back and the free leg behind you as a counterweight.",
            "Lower until you feel the standing hamstring load, without rounding the low back, then squeeze the glute to stand.",
            "If you keep hopping, lightly tap the free toes down until the standing hip is honest.",
        ],
        [
            ("Squatting instead of hinging.", "The standing shin stays fairly vertical. Hips go back."),
            ("The free leg swinging out to the side.", "Point the heel at the wall behind you."),
            ("Looking at the floor and rounding.", "Pick a spot on the ground a few metres ahead and keep the back long."),
        ],
        [("Standing foot", "Grip the floor. The big toe stays down."), ("Hips", "Square. Do not open the trailing hip like a gate.")],
        [{"goal": "Strength", "sets": "3–4", "reps": "6–10 / leg"}, {"goal": "Control", "sets": "3", "reps": "8–12 / leg"}],
        [
            ("Dumbbell in which hand?", "Opposite hand (contralateral) is the usual starting point. Same-side is a little easier on balance for some people."),
            ("Do I need to touch the floor?", "No. Range is hamstring length and a flat back, not a race to the plates."),
            ("Why do I wobble?", "That is the point at first. Slow down. A wall nearby is allowed."),
        ],
    ),
    "wall-sit": rec(
        "Wall Sit",
        "Wall sit: how to, time, muscles",
        "How to wall sit: back on the wall, thighs around parallel, hold. Setup, time targets, and common mistakes.",
        "The wall sit is an isometric squat against a wall. You sit with thighs around parallel and hold. It trains the quads without needing a bar. Time under tension is the load.",
        [
            "Put your back flat on a wall. Walk the feet out and slide down until the thighs are around parallel.",
            "Knees stack over the ankles, not past a painful point. Weight through the whole foot.",
            "Hold. Breathe. If you start sliding, the stance is too low or you are done.",
            "Stand by walking the feet in, not by locking the knees hard against the wall.",
        ],
        [
            ("Thighs far above parallel so it is just leaning.", "Sit down until it is actually a squat angle."),
            ("Knees caving in.", "Push them out over the feet."),
            ("Holding the breath.", "Breathe. This is a long isometric, not a max lift."),
        ],
        [("Back", "Whole back on the wall, not just the shoulders."), ("Feet", "If the heels lift, slide the feet out a little.")],
        [{"goal": "Endurance", "sets": "3–5", "reps": "20–45s"}, {"goal": "Finisher", "sets": "2–3", "reps": "45–70s"}],
        [
            ("Are wall sits useful?", "They are a simple quad isometric. Use them as a finisher or when you have no bar, not as your only squat."),
            ("How long should I hold?", "Start with 20–30 seconds of honest parallel. Add time before you add a plate on the lap."),
            ("Knees over toes?", "A little forward is fine if the heel stays down. Pain is the stop sign."),
        ],
    ),
}

added = 0
for slug, record in new.items():
    if slug in data:
        print("skip existing", slug)
        continue
    data[slug] = record
    added += 1

p.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
print("added", added, "total", len(data))
