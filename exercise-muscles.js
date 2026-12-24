// Typical muscle involvement for catalogue movements, grouped by movement pattern.
const exerciseMuscleProfiles = {
 adduction:'przywodziciele uda',
 sideSquat:'przywodziciele uda, czworogłowe uda, pośladki',
 pull:'najszersze grzbietu, bicepsy, mięśnie ramienne, przedramiona',
 scapularPull:'dolna część mięśni czworobocznych, najszersze grzbietu',
 row:'najszersze grzbietu, równoległoboczne, środkowa część mięśni czworobocznych, tylne naramienne, bicepsy',
 pullover:'najszersze grzbietu, obłe większe, mięśnie piersiowe',
 biceps:'bicepsy, mięśnie ramienne, ramienno-promieniowe',
 forearmFlex:'zginacze nadgarstka i palców',
 forearmExtend:'prostowniki nadgarstka, mięśnie przedramion',
 forearmRotate:'mięśnie przedramion odpowiedzialne za obrót',
 grip:'zginacze palców i mięśnie przedramion',
 carry:'przedramiona, mięśnie czworoboczne, mięśnie tułowia',
 calf:'brzuchate i płaszczkowate łydki',
 seatedCalf:'głównie mięśnie płaszczkowate łydki',
 chest:'mięśnie piersiowe, przednie naramienne, tricepsy',
 fly:'mięśnie piersiowe, przednie naramienne',
 pushup:'mięśnie piersiowe, tricepsy, przednie naramienne, mięśnie brzucha',
 dip:'tricepsy, mięśnie piersiowe, przednie naramienne',
 triceps:'tricepsy',
 scapularPush:'zębate przednie, mięśnie brzucha',
 abs:'mięśnie proste i skośne brzucha',
 antiRotation:'mięśnie skośne i głębokie mięśnie brzucha',
 lateralCore:'mięśnie skośne brzucha, czworoboczne lędźwi',
 sidePlank:'mięśnie skośne brzucha, pośladkowe średnie, stabilizatory barków',
 sidePlankAdduction:'przywodziciele uda, mięśnie skośne brzucha, stabilizatory barków',
 coreSupport:'mięśnie brzucha, pośladki, stabilizatory łopatek',
 legRaise:'zginacze bioder, mięśnie brzucha',
 hangingRaise:'zginacze bioder, mięśnie brzucha, przedramiona',
 lSit:'zginacze bioder, czworogłowe uda, mięśnie brzucha, tricepsy',
 manna:'przednie naramienne, zginacze bioder, czworogłowe uda, mięśnie brzucha, tricepsy',
 dragonFlag:'mięśnie proste i skośne brzucha, pośladki, najszersze grzbietu jako stabilizatory',
 rollout:'mięśnie brzucha, najszersze grzbietu, stabilizatory barków',
 birdDog:'prostowniki grzbietu, pośladki, mięśnie brzucha',
 squat:'czworogłowe uda, pośladkowe wielkie, przywodziciele uda',
 singleLeg:'czworogłowe uda, pośladkowe wielkie i średnie, przywodziciele uda',
 quad:'czworogłowe uda',
 glute:'pośladkowe wielkie, mięśnie tylnej części uda',
 gluteSide:'pośladkowe średnie i małe',
 hamstring:'mięśnie dwugłowe uda, półścięgniste i półbłoniaste',
 hinge:'mięśnie tylnej części uda, pośladkowe wielkie, prostowniki grzbietu',
 deadlift:'pośladkowe wielkie, mięśnie tylnej części uda, czworogłowe uda, prostowniki grzbietu',
 backExtension:'prostowniki grzbietu, pośladkowe wielkie, mięśnie tylnej części uda',
 tibialis:'piszczelowe przednie',
 overhead:'przednie i boczne naramienne, tricepsy, mięśnie czworoboczne i zębate przednie',
 frontRaise:'przednie naramienne, górna część mięśni piersiowych',
 lateralRaise:'boczne naramienne, mięśnie nadgrzebieniowe',
 rearRaise:'tylne naramienne, równoległoboczne, środkowa część mięśni czworobocznych',
 facePull:'tylne naramienne, rotatory zewnętrzne barków, środkowa część mięśni czworobocznych',
 yRaise:'dolna część mięśni czworobocznych, naramienne',
 uprightRow:'boczne naramienne, górna część mięśni czworobocznych',
 shrug:'górna część mięśni czworobocznych, dźwigacze łopatek',
 olympicPull:'pośladki, czworogłowe uda, mięśnie tylnej części uda, mięśnie czworoboczne',
 olympicOverhead:'pośladki, czworogłowe uda, mięśnie tylnej części uda, naramienne i stabilizatory tułowia',
 squatPress:'czworogłowe uda, pośladki, naramienne, tricepsy',
 getUp:'stabilizatory barków, mięśnie skośne brzucha, pośladki, czworogłowe uda',
 handstand:'naramienne, tricepsy, zębate przednie, mięśnie czworoboczne, przedramiona',
 straightPress:'przednie naramienne, zębate przednie, mięśnie czworoboczne, zginacze bioder i brzuch',
 frontLever:'najszersze grzbietu, obłe większe, mięśnie brzucha i pośladki',
 frontLeverRow:'najszersze grzbietu, tylne naramienne, bicepsy, mięśnie brzucha',
 backLever:'przednie naramienne, mięśnie piersiowe, bicepsy, mięśnie tułowia i pośladki',
 germanHang:'stabilizatory barków i łopatek, przedramiona w zwisie',
 planche:'przednie naramienne, mięśnie piersiowe, zębate przednie, tricepsy, mięśnie brzucha',
 support:'tricepsy, mięśnie piersiowe, przednie naramienne, stabilizatory łopatek',
 flag:'mięśnie skośne brzucha i czworoboczne lędźwi, najszersze grzbietu, naramienne',
 cross:'mięśnie piersiowe, najszersze grzbietu, obłe większe, stabilizatory barków i łopatek',
 invertedCross:'naramienne, mięśnie czworoboczne, zębate przednie i stabilizatory barków',
 victorian:'tylne naramienne, najszersze grzbietu, stabilizatory łopatek, mięśnie tułowia',
 muscleUp:'najszersze grzbietu i bicepsy w podciągnięciu, mięśnie piersiowe i tricepsy w podporze',
 ringsKip:'zginacze bioder, mięśnie brzucha, najszersze grzbietu i stabilizatory barków',
 ringsRotation:'mięśnie tułowia, najszersze grzbietu, naramienne i stabilizatory łopatek',
 hefesto:'bicepsy, mięśnie ramienne, przednie naramienne i stabilizatory barków'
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

function catalogueMuscleFocus(exercise,gymEntry){
 if(exercise.builtin){
  const variant=calisthenicsMuscleVariants[exercise.group]?.find(([name])=>name.test(exercise.name));
  return exerciseMuscleProfiles[variant?.[1]||calisthenicsMuscleGroups[exercise.group]]||'';
 }
 if(!gymEntry)return '';
 const group=gymMuscleGroups[gymEntry.muscles];
 const variant=group?.variants?.find(([name])=>name.test(gymEntry.name));
 return exerciseMuscleProfiles[variant?.[1]||group?.fallback]||gymEntry.muscles;
}
