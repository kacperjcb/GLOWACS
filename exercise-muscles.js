// Typical muscle involvement for catalogue movements, grouped by movement pattern.
const exerciseMuscleProfiles = {
 adduction:{pl:'przywodziciele uda',en:'hip adductors'},
 sideSquat:{pl:'przywodziciele uda, czworogłowe uda, pośladki',en:'hip adductors, quadriceps, glutes'},
 pull:{pl:'najszersze grzbietu, bicepsy, mięśnie ramienne, przedramiona',en:'lats, biceps, brachialis, forearms'},
 scapularPull:{pl:'dolna część mięśni czworobocznych, najszersze grzbietu',en:'lower trapezius, lats'},
 row:{pl:'najszersze grzbietu, równoległoboczne, środkowa część mięśni czworobocznych, tylne naramienne, bicepsy',en:'lats, rhomboids, middle trapezius, rear delts, biceps'},
 pullover:{pl:'najszersze grzbietu, obłe większe, mięśnie piersiowe',en:'lats, teres major, pectorals'},
 biceps:{pl:'bicepsy, mięśnie ramienne, ramienno-promieniowe',en:'biceps, brachialis, brachioradialis'},
 forearmFlex:{pl:'zginacze nadgarstka i palców',en:'wrist and finger flexors'},
 forearmExtend:{pl:'prostowniki nadgarstka, mięśnie przedramion',en:'wrist extensors, forearm muscles'},
 forearmRotate:{pl:'mięśnie przedramion odpowiedzialne za obrót',en:'forearm pronators and supinators'},
 grip:{pl:'zginacze palców i mięśnie przedramion',en:'finger flexors and forearm muscles'},
 carry:{pl:'przedramiona, mięśnie czworoboczne, mięśnie tułowia',en:'forearms, traps, core muscles'},
 calf:{pl:'brzuchate i płaszczkowate łydki',en:'gastrocnemius and soleus'},
 seatedCalf:{pl:'głównie mięśnie płaszczkowate łydki',en:'mainly the soleus'},
 chest:{pl:'mięśnie piersiowe, przednie naramienne, tricepsy',en:'pectorals, front delts, triceps'},
 fly:{pl:'mięśnie piersiowe, przednie naramienne',en:'pectorals, front delts'},
 pushup:{pl:'mięśnie piersiowe, tricepsy, przednie naramienne, mięśnie brzucha',en:'pectorals, triceps, front delts, abdominals'},
 dip:{pl:'tricepsy, mięśnie piersiowe, przednie naramienne',en:'triceps, pectorals, front delts'},
 triceps:{pl:'tricepsy',en:'triceps'},
 scapularPush:{pl:'zębate przednie, mięśnie brzucha',en:'serratus anterior, abdominals'},
 abs:{pl:'mięśnie proste i skośne brzucha',en:'rectus abdominis and obliques'},
 antiRotation:{pl:'mięśnie skośne i głębokie mięśnie brzucha',en:'obliques and deep abdominals'},
 lateralCore:{pl:'mięśnie skośne brzucha, czworoboczne lędźwi',en:'obliques, quadratus lumborum'},
 sidePlank:{pl:'mięśnie skośne brzucha, pośladkowe średnie, stabilizatory barków',en:'obliques, gluteus medius, shoulder stabilisers'},
 sidePlankAdduction:{pl:'przywodziciele uda, mięśnie skośne brzucha, stabilizatory barków',en:'hip adductors, obliques, shoulder stabilisers'},
 coreSupport:{pl:'mięśnie brzucha, pośladki, stabilizatory łopatek',en:'abdominals, glutes, scapular stabilisers'},
 legRaise:{pl:'zginacze bioder, mięśnie brzucha',en:'hip flexors, abdominals'},
 hangingRaise:{pl:'zginacze bioder, mięśnie brzucha, przedramiona',en:'hip flexors, abdominals, forearms'},
 lSit:{pl:'zginacze bioder, czworogłowe uda, mięśnie brzucha, tricepsy',en:'hip flexors, quadriceps, abdominals, triceps'},
 manna:{pl:'przednie naramienne, zginacze bioder, czworogłowe uda, mięśnie brzucha, tricepsy',en:'front delts, hip flexors, quadriceps, abdominals, triceps'},
 dragonFlag:{pl:'mięśnie proste i skośne brzucha, pośladki, najszersze grzbietu jako stabilizatory',en:'rectus abdominis and obliques, glutes, lats as stabilisers'},
 rollout:{pl:'mięśnie brzucha, najszersze grzbietu, stabilizatory barków',en:'abdominals, lats, shoulder stabilisers'},
 birdDog:{pl:'prostowniki grzbietu, pośladki, mięśnie brzucha',en:'spinal erectors, glutes, abdominals'},
 squat:{pl:'czworogłowe uda, pośladkowe wielkie, przywodziciele uda',en:'quadriceps, gluteus maximus, hip adductors'},
 singleLeg:{pl:'czworogłowe uda, pośladkowe wielkie i średnie, przywodziciele uda',en:'quadriceps, gluteus maximus and medius, hip adductors'},
 quad:{pl:'czworogłowe uda',en:'quadriceps'},
 glute:{pl:'pośladkowe wielkie, mięśnie tylnej części uda',en:'gluteus maximus, hamstrings'},
 gluteSide:{pl:'pośladkowe średnie i małe',en:'gluteus medius and minimus'},
 hamstring:{pl:'mięśnie dwugłowe uda, półścięgniste i półbłoniaste',en:'biceps femoris, semitendinosus and semimembranosus'},
 hinge:{pl:'mięśnie tylnej części uda, pośladkowe wielkie, prostowniki grzbietu',en:'hamstrings, gluteus maximus, spinal erectors'},
 deadlift:{pl:'pośladkowe wielkie, mięśnie tylnej części uda, czworogłowe uda, prostowniki grzbietu',en:'gluteus maximus, hamstrings, quadriceps, spinal erectors'},
 backExtension:{pl:'prostowniki grzbietu, pośladkowe wielkie, mięśnie tylnej części uda',en:'spinal erectors, gluteus maximus, hamstrings'},
 tibialis:{pl:'piszczelowe przednie',en:'tibialis anterior'},
 overhead:{pl:'przednie i boczne naramienne, tricepsy, mięśnie czworoboczne i zębate przednie',en:'front and side delts, triceps, traps and serratus anterior'},
 frontRaise:{pl:'przednie naramienne, górna część mięśni piersiowych',en:'front delts, upper pectorals'},
 lateralRaise:{pl:'boczne naramienne, mięśnie nadgrzebieniowe',en:'side delts, supraspinatus'},
 rearRaise:{pl:'tylne naramienne, równoległoboczne, środkowa część mięśni czworobocznych',en:'rear delts, rhomboids, middle trapezius'},
 facePull:{pl:'tylne naramienne, rotatory zewnętrzne barków, środkowa część mięśni czworobocznych',en:'rear delts, shoulder external rotators, middle trapezius'},
 yRaise:{pl:'dolna część mięśni czworobocznych, naramienne',en:'lower trapezius, delts'},
 uprightRow:{pl:'boczne naramienne, górna część mięśni czworobocznych',en:'side delts, upper trapezius'},
 shrug:{pl:'górna część mięśni czworobocznych, dźwigacze łopatek',en:'upper trapezius, levator scapulae'},
 olympicPull:{pl:'pośladki, czworogłowe uda, mięśnie tylnej części uda, mięśnie czworoboczne',en:'glutes, quadriceps, hamstrings, traps'},
 olympicOverhead:{pl:'pośladki, czworogłowe uda, mięśnie tylnej części uda, naramienne i stabilizatory tułowia',en:'glutes, quadriceps, hamstrings, delts and core stabilisers'},
 squatPress:{pl:'czworogłowe uda, pośladki, naramienne, tricepsy',en:'quadriceps, glutes, delts, triceps'},
 getUp:{pl:'stabilizatory barków, mięśnie skośne brzucha, pośladki, czworogłowe uda',en:'shoulder stabilisers, obliques, glutes, quadriceps'},
 handstand:{pl:'naramienne, tricepsy, zębate przednie, mięśnie czworoboczne, przedramiona',en:'delts, triceps, serratus anterior, traps, forearms'},
 straightPress:{pl:'przednie naramienne, zębate przednie, mięśnie czworoboczne, zginacze bioder i brzuch',en:'front delts, serratus anterior, traps, hip flexors and abdominals'},
 frontLever:{pl:'najszersze grzbietu, obłe większe, mięśnie brzucha i pośladki',en:'lats, teres major, abdominals and glutes'},
 frontLeverRow:{pl:'najszersze grzbietu, tylne naramienne, bicepsy, mięśnie brzucha',en:'lats, rear delts, biceps, abdominals'},
 backLever:{pl:'przednie naramienne, mięśnie piersiowe, bicepsy, mięśnie tułowia i pośladki',en:'front delts, pectorals, biceps, core muscles and glutes'},
 germanHang:{pl:'stabilizatory barków i łopatek, przedramiona w zwisie',en:'shoulder and scapular stabilisers, forearms during the hang'},
 planche:{pl:'przednie naramienne, mięśnie piersiowe, zębate przednie, tricepsy, mięśnie brzucha',en:'front delts, pectorals, serratus anterior, triceps, abdominals'},
 support:{pl:'tricepsy, mięśnie piersiowe, przednie naramienne, stabilizatory łopatek',en:'triceps, pectorals, front delts, scapular stabilisers'},
 flag:{pl:'mięśnie skośne brzucha i czworoboczne lędźwi, najszersze grzbietu, naramienne',en:'obliques and quadratus lumborum, lats, delts'},
 cross:{pl:'mięśnie piersiowe, najszersze grzbietu, obłe większe, stabilizatory barków i łopatek',en:'pectorals, lats, teres major, shoulder and scapular stabilisers'},
 invertedCross:{pl:'naramienne, mięśnie czworoboczne, zębate przednie i stabilizatory barków',en:'delts, traps, serratus anterior and shoulder stabilisers'},
 victorian:{pl:'tylne naramienne, najszersze grzbietu, stabilizatory łopatek, mięśnie tułowia',en:'rear delts, lats, scapular stabilisers, core muscles'},
 muscleUp:{pl:'najszersze grzbietu i bicepsy w podciągnięciu, mięśnie piersiowe i tricepsy w podporze',en:'lats and biceps in the pull, pectorals and triceps in the support'},
 ringsKip:{pl:'zginacze bioder, mięśnie brzucha, najszersze grzbietu i stabilizatory barków',en:'hip flexors, abdominals, lats and shoulder stabilisers'},
 ringsRotation:{pl:'mięśnie tułowia, najszersze grzbietu, naramienne i stabilizatory łopatek',en:'core muscles, lats, delts and scapular stabilisers'},
 hefesto:{pl:'bicepsy, mięśnie ramienne, przednie naramienne i stabilizatory barków',en:'biceps, brachialis, front delts and shoulder stabilisers'}
};

const calisthenicsMuscleGroups = {
 'Handstands':'handstand',
 'Handstand Pushups':'overhead',
 'L, Str-L, V, Manna':'lSit',
 'Back Lever':'backLever',
 'Rows':'row',
 'Pull-ups':'pull',
 'Pushups':'pushup',
 'Dips / OA Dips':'dip',
 'Ring Dips':'dip',
 'Squats':'squat',
 'Glute Bridge / Hip Thrusts':'glute',
 'Natural Ham Curl / Nordic Curl':'hamstring',
 'Shrimp Squat':'singleLeg',
 'Hanging Leg Raises':'hangingRaise',
 'Dragon Flag':'dragonFlag',
 'Weighted Pull-ups':'pull',
 'Explosive Pull-ups':'pull',
 'Weighted Dips':'dip',
 'Ab Wheel':'rollout',
 'Reverse Hyperextensions':'backExtension',
 'Planche (PB/FL)':'planche',
 'Muscle-ups / Inverted MUs':'muscleUp',
 'Front Lever':'frontLever',
 'R Pull-ups + OAC':'pull',
 'Rings Planche':'planche',
 'Quad dominant moves':'quad',
 'Impossible dip':'triceps',
 'Rings HS':'handstand',
 'Press Handstands':'handstand',
 'Straight Arm Press HS':'straightPress',
 'FL Rows':'frontLeverRow',
 'One Arm Pushups':'pushup',
 'Elbow Levers':'support',
 'Flag':'flag',
 'Rings Full Statics':'support',
 'Rings Felge Skills':'ringsRotation',
 'Bodyweight bicep curls':'hefesto',
 'Rings Press HS':'handstand',
 'PB/FL PL Pushups':'planche',
 'Rings Kip Skills':'ringsKip',
 'Rings HSPU':'overhead',
 'Rings PL Pushups':'planche',
 'One arm statics':'support',
 'Iron Cross':'cross',
 'Victorian cross (VC) variations':'victorian'
};

const calisthenicsMuscleVariants = {
 'L, Str-L, V, Manna':[[/^Manna$/,'manna']],
 'Back Lever':[[/^German Hang$/,'germanHang']],
 'Pull-ups':[[/^Pullover$/,'pullover']],
 'Pushups':[[/Diamond/,'dip'],[/PPPU|Maltese/,'planche']],
 'Ring Dips':[[/Support/,'support']],
 'Weighted Dips':[[/Maltese/,'planche']],
 'Natural Ham Curl / Nordic Curl':[[/^Hip Hinge/,'hinge']],
 'Hanging Leg Raises':[[/^Floor tuck|^FL straight/,'legRaise']],
 'Dragon Flag':[[/^Floor tuck|^FL straight/,'legRaise']],
 'Ab Wheel':[[/Plank/,'coreSupport']],
 'Muscle-ups / Inverted MUs':[[/Felge|Rotation|Butterfly/,'ringsRotation']],
 'Rings Full Statics':[[/L-Sit|Str-L|V-Sit/,'lSit'],[/^Back Lever$/,'backLever'],[/^Front Lever$/,'frontLever'],[/^Iron Cross$/,'cross'],[/^Inverted Cross$/,'invertedCross'],[/PL|Planche/,'planche']],
 'One arm statics':[[/front lever/,'frontLever'],[/back lever/,'backLever'],[/dragon press/,'victorian'],[/planche/,'planche']],
 'Iron Cross':[[/^Hang Pull to Back Lever$/,'backLever'],[/^Butterfly Mount$/,'ringsRotation']]
};

const gymMuscleGroups = {
 'Adductors':{fallback:'adduction',variants:[[/Copenhagen/,'sidePlankAdduction'],[/Cossack/,'sideSquat']]},
 'Back':{fallback:'row',variants:[[/Scapular/,'scapularPull'],[/Pullover|Straight-Arm/,'pullover'],[/Pull-Up|Chin-Up|Pulldown/,'pull']]},
 'Biceps':{fallback:'biceps'},
 'Calves':{fallback:'calf',variants:[[/Seated/,'seatedCalf']]},
 'Chest':{fallback:'chest',variants:[[/Fly|Crossover/,'fly'],[/Push-Up/,'pushup'],[/Dip/,'dip']]},
 'Core':{fallback:'abs',variants:[
  [/Pallof|Dead Bug/,'antiRotation'],[/Side Plank/,'sidePlank'],[/Side Bend/,'lateralCore'],
  [/Bird Dog/,'birdDog'],[/Rollout/,'rollout'],[/Dragon Flag/,'dragonFlag'],[/^L-Sit$/,'lSit'],
  [/Hanging|Toes-to-Bar/,'hangingRaise'],[/Captain's Chair|Lying Leg Raise|Flutter Kick|Mountain Climber|V-Up/,'legRaise'],
  [/Plank/,'coreSupport'],[/Woodchop|Russian Twist|Rotary Torso|Cable Lift/,'lateralCore']
 ]},
 'Forearms & Grip':{fallback:'grip',variants:[
  [/Carry/,'carry'],[/Pronation|Supination/,'forearmRotate'],[/Reverse.*Wrist Curl/,'forearmExtend'],
  [/Wrist Curl/,'forearmFlex'],[/Reverse.*Curl/,'biceps']
 ]},
 'Full Body':{fallback:'olympicPull',variants:[
  [/Carry/,'carry'],[/Get-Up|Windmill/,'getUp'],[/Swing/,'hinge'],[/Goblet Squat/,'squat'],
  [/Thruster/,'squatPress'],[/Jerk|Press|Man Maker/,'olympicOverhead'],[/Clean Pull|Snatch Pull/,'olympicPull'],[/Snatch/,'olympicOverhead']
 ]},
 'Glutes':{fallback:'glute',variants:[
  [/Clamshell|Lateral Walk|Abduction/,'gluteSide'],[/Lunge/,'singleLeg'],[/Squat/,'squat'],
  [/Pull-Through/,'hinge'],[/Reverse Hyperextension/,'backExtension']
 ]},
 'Hamstrings':{fallback:'hamstring',variants:[[/Deadlift|Good Morning/,'hinge']]},
 'Lower Back':{fallback:'backExtension'},
 'Lower Leg':{fallback:'tibialis'},
 'Posterior Chain':{fallback:'deadlift',variants:[[/Block Pull|Rack Pull/,'hinge']]},
 'Quadriceps':{fallback:'squat',variants:[
  [/Leg Extension|Reverse Nordic|Sissy Squat|Wall Sit/,'quad'],[/Split Squat|Lunge|Step-Up|Pistol/,'singleLeg']
 ]},
 'Shoulders':{fallback:'overhead',variants:[
  [/Face Pull/,'facePull'],[/Reverse Fly|Rear Delt|Reverse Pec Deck/,'rearRaise'],
  [/Lateral Raise/,'lateralRaise'],[/Front Raise/,'frontRaise'],[/Y Raise/,'yRaise'],[/Upright Row/,'uprightRow'],
  [/Push Press/,'squatPress']
 ]},
 'Trapezius':{fallback:'shrug',variants:[[/Carry/,'carry']]},
 'Triceps':{fallback:'triceps',variants:[[/Dip|Close-Grip.*Press|Diamond Push-Up|JM Press/,'dip']]}
};

function catalogueMuscleFocus(exercise,gymEntry,language='pl'){
 if(exercise.builtin){
  const variant=calisthenicsMuscleVariants[exercise.group]?.find(([name])=>name.test(exercise.name));
  return exerciseMuscleProfiles[variant?.[1]||calisthenicsMuscleGroups[exercise.group]]?.[language]||'';
 }
 if(!gymEntry)return '';
 const group=gymMuscleGroups[gymEntry.muscles];
 const variant=group?.variants?.find(([name])=>name.test(gymEntry.name));
 return exerciseMuscleProfiles[variant?.[1]||group?.fallback]?.[language]||gymEntry.muscles;
}
