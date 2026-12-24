/* Trap Attack! — content: traps, worlds, rooms, burglars, education, challenges */
window.TA_DATA = (() => {
  'use strict';

  const TRAPS = [
    { id:'banana', name:'Banana Peel', letter:'B', word:'BANANA', cost:8, effect:'slow', chain:'slide', manual:false, color:'#ffe14d', unlock:1, blurb:'Whoops! Instant cartoon slip.' },
    { id:'pie', name:'Cream Pie', letter:'P', word:'PIE', cost:10, effect:'slow', chain:'none', manual:true, color:'#fff4d6', unlock:1, blurb:'Splat! Face full of whipped cream.' },
    { id:'glove', name:'Boxing Glove', letter:'G', word:'GLOVE', cost:12, effect:'launch', chain:'launch', manual:true, color:'#ff4d6d', unlock:1, blurb:'BOING! A giant inflatable punch.' },
    { id:'balloon', name:'Water Balloons', letter:'W', word:'BALLOON', cost:9, effect:'slow', chain:'none', manual:true, color:'#4dc4ff', unlock:1, blurb:'Splash party in a bunch.' },
    { id:'bubble', name:'Bubble Cannon', letter:'B', word:'BUBBLE', cost:11, effect:'flee', chain:'float', manual:true, color:'#9be7ff', unlock:1, blurb:'Traps a burglar in a giant bubble.' },
    { id:'ball', name:'Bouncing Ball', letter:'B', word:'BALL', cost:10, effect:'launch', chain:'bounce', manual:false, color:'#ff8a3d', unlock:1, blurb:'Boing boing across the room.' },
    { id:'confetti', name:'Confetti Pop', letter:'C', word:'CONFETTI', cost:7, effect:'slow', chain:'none', manual:true, color:'#ff6fb1', unlock:1, blurb:'A surprise party they did not RSVP.' },
    { id:'feather', name:'Feather Tornado', letter:'F', word:'FEATHER', cost:12, effect:'slow', chain:'spin', manual:false, color:'#f4e4c8', unlock:2, blurb:'Covers them in feathers. Cluck cluck!' },
    { id:'string', name:'Silly String', letter:'S', word:'STRING', cost:9, effect:'slow', chain:'none', manual:true, color:'#7dffb3', unlock:2, blurb:'Sticky rainbow noodles everywhere.' },
    { id:'ducks', name:'Duck Avalanche', letter:'D', word:'DUCK', cost:13, effect:'launch', chain:'slide', manual:false, color:'#ffe566', unlock:2, blurb:'A hundred rubber ducks. Quack attack!' },
    { id:'pillow', name:'Pillow Launcher', letter:'P', word:'PILLOW', cost:11, effect:'launch', chain:'launch', manual:true, color:'#d9c4ff', unlock:2, blurb:'Soft, fluffy, and surprisingly speedy.' },
    { id:'spaghetti', name:'Spaghetti Shower', letter:'S', word:'SPAGHETTI', cost:12, effect:'slow', chain:'none', manual:false, color:'#f0c14b', unlock:2, blurb:'They think they became a noodle monster.' },
    { id:'popcorn', name:'Popcorn Blast', letter:'P', word:'POPCORN', cost:8, effect:'slow', chain:'none', manual:true, color:'#fff3b0', unlock:2, blurb:'Pop pop pop! Movie night gone wild.' },
    { id:'pudding', name:'Pudding Splash', letter:'P', word:'PUDDING', cost:10, effect:'slow', chain:'slide', manual:false, color:'#8b5a2b', unlock:3, blurb:'Chocolate floor skating, anyone?' },
    { id:'jelly', name:'Bouncing Jelly', letter:'J', word:'JELLY', cost:12, effect:'launch', chain:'bounce', manual:false, color:'#ff5d8f', unlock:3, blurb:'Wibble wobble trampoline dessert.' },
    { id:'clown', name:'Spring Clown', letter:'C', word:'CLOWN', cost:14, effect:'redirect', chain:'none', manual:true, color:'#ff7a59', unlock:3, blurb:'Honk! Wrong way, silly burglar.' },
    { id:'dino', name:'Toy Dinosaur', letter:'D', word:'DINO', cost:13, effect:'flee', chain:'none', manual:true, color:'#3fae4f', unlock:3, blurb:'ROAR! Tiny arms, huge attitude.' },
    { id:'cars', name:'Toy Cars', letter:'C', word:'CARS', cost:11, effect:'redirect', chain:'slide', manual:true, color:'#3a8ee6', unlock:3, blurb:'Remote-control zoomies underfoot.' },
    { id:'snowball', name:'Giant Snowball', letter:'S', word:'SNOWBALL', cost:12, effect:'launch', chain:'slide', manual:false, color:'#e8f6ff', unlock:1, blurb:'A rolling winter hug of snow.' },
    { id:'snowman', name:'Snowman Surprise', letter:'S', word:'SNOWMAN', cost:14, effect:'flee', chain:'none', manual:true, color:'#ffffff', unlock:1, blurb:'The snowman was watching. Always.' },
    { id:'slime', name:'Slime Puddle', letter:'S', word:'SLIME', cost:9, effect:'slow', chain:'none', manual:false, color:'#7dff6a', unlock:1, blurb:'Glowing footprints for days.' },
    { id:'freeze', name:'Freeze Ray', letter:'F', word:'FREEZE', cost:15, effect:'slow', chain:'none', manual:true, color:'#7fd3ff', unlock:4, blurb:'Ice-cube burglar popsicle.' },
    { id:'robot', name:'Dancing Robot', letter:'R', word:'ROBOT', cost:16, effect:'slow', chain:'none', manual:true, color:'#c0c8d8', unlock:4, blurb:'They cannot stop the robot dance.' },
    { id:'inflate', name:'Inflatable Wall', letter:'I', word:'INFLATE', cost:10, effect:'redirect', chain:'none', manual:false, color:'#ffb066', unlock:3, blurb:'Boing! Detour to the other door.' },
    { id:'whoopee', name:'Whoopee Cushion', letter:'W', word:'WHOOPEE', cost:8, effect:'slow', chain:'none', manual:false, color:'#ff8fb1', unlock:2, blurb:'Pfffft. The classic. The legend.' },
    { id:'ghost', name:'Cartoon Ghost', letter:'G', word:'GHOST', cost:13, effect:'flee', chain:'none', manual:true, color:'#e8f0ff', unlock:4, blurb:'Boo! Friendly, floaty, and loud.' },
    { id:'toilet', name:'Talking Toilet', letter:'T', word:'TOILET', cost:12, effect:'redirect', chain:'none', manual:true, color:'#dfefff', unlock:3, blurb:'It has opinions. And a flush.' },
    { id:'sock', name:'Sock Monster', letter:'S', word:'SOCK', cost:14, effect:'drop', chain:'none', manual:true, color:'#ff6b6b', unlock:4, blurb:'Eats stolen loot. Hates matching pairs.' },
    { id:'tickle', name:'Tickle Machine', letter:'T', word:'TICKLE', cost:13, effect:'drop', chain:'none', manual:true, color:'#ffd36b', unlock:4, blurb:'Giggle until they drop everything.' },
    { id:'gum', name:'Bubblegum Trap', letter:'G', word:'GUM', cost:11, effect:'slow', chain:'float', manual:false, color:'#ff9ad5', unlock:3, blurb:'A bubble so big they float away.' },
    { id:'mallow', name:'Rolling Marshmallow', letter:'M', word:'MALLOW', cost:12, effect:'launch', chain:'slide', manual:false, color:'#fff8ee', unlock:4, blurb:'Soft, sticky, and unstoppable.' },
    { id:'chicken', name:'Rubber Chicken', letter:'C', word:'CHICKEN', cost:10, effect:'launch', chain:'launch', manual:true, color:'#ffe14d', unlock:2, blurb:'Squeaky poultry of justice.' },
    { id:'music', name:'Dance Trap', letter:'M', word:'MUSIC', cost:14, effect:'slow', chain:'none', manual:true, color:'#b49cff', unlock:5, blurb:'The floor is a disco. No choice.' },
    { id:'shrink', name:'Shrink Machine', letter:'S', word:'SHRINK', cost:16, effect:'slow', chain:'none', manual:true, color:'#7dffd4', unlock:5, blurb:'Tiny burglar, tiny problems.' },
    { id:'backward', name:'Backward Spell', letter:'B', word:'BACKWARD', cost:15, effect:'redirect', chain:'none', manual:true, color:'#c9a0ff', unlock:5, blurb:'They moonwalk right back outside.' },
    { id:'hamster', name:'Hamster Ball', letter:'H', word:'HAMSTER', cost:14, effect:'launch', chain:'bounce', manual:false, color:'#ffd9a0', unlock:5, blurb:'Round and rolling like a snack.' },
    { id:'paint', name:'Paint Splash', letter:'P', word:'PAINT', cost:9, effect:'slow', chain:'none', manual:true, color:'#5ad0ff', unlock:2, blurb:'Rainbow makeover, no appointment.' },
    { id:'hiccup', name:'Hiccup Machine', letter:'H', word:'HICCUP', cost:11, effect:'slow', chain:'none', manual:true, color:'#ffb3c7', unlock:4, blurb:'Hic! Hic! Hiccup parade.' },
    { id:'tornado', name:'Cartoon Tornado', letter:'T', word:'TORNADO', cost:17, effect:'launch', chain:'spin', manual:true, color:'#9ad0ff', unlock:6, blurb:'Spin cycle for sneaky grown-ups.' },
    { id:'portal', name:'Teleport Portal', letter:'T', word:'PORTAL', cost:18, effect:'flee', chain:'teleport', manual:true, color:'#7a5cff', unlock:6, blurb:'Zap! Right back to the front yard.' },
  ];

  const WORLDS = [
    { id:1, name:'Christmas House', short:'House', sky:['#1b3a6b','#4a7ab5','#f2c9a0'], wall:'#f4e2c8', floor:'#c48a4a', accent:'#d4242a', trim:'#2f7d3a', snow:true, lights:true, music:'xmas', burglars:2, rooms:['porch','living','kitchen','stairs','bedroom','bath','play','garage','basement','attic','yard','secret'] },
    { id:2, name:'The Giant Mansion', short:'Mansion', sky:['#2a2458','#6a5aa8','#f0d8b0'], wall:'#efe4d4', floor:'#8a5a3a', accent:'#c9a227', trim:'#5a3a78', snow:true, lights:true, music:'waltz', burglars:3, rooms:['porch','living','kitchen','stairs','bedroom','bath','play','garage','basement','attic','yard','secret'] },
    { id:3, name:'The Toy Store', short:'Toys', sky:['#ff9ad5','#ffd36b','#8fe3ff'], wall:'#fff4d8', floor:'#f0a35a', accent:'#ff5d8f', trim:'#3a8ee6', snow:false, lights:true, music:'toys', burglars:3, rooms:['porch','living','kitchen','stairs','bedroom','play','garage','attic','yard','secret'] },
    { id:4, name:'The Hotel', short:'Hotel', sky:['#1a2a4a','#3d6a9a','#f2d2a0'], wall:'#f7efe4', floor:'#6a3a4a', accent:'#e6c35a', trim:'#2a6a6a', snow:false, lights:true, music:'hotel', burglars:3, rooms:['porch','living','kitchen','stairs','bedroom','bath','garage','basement','yard','secret'] },
    { id:5, name:'Amusement Park', short:'Park', sky:['#ff7ab0','#ffd36b','#7ad0ff'], wall:'#fff0c8', floor:'#e07a3a', accent:'#ff4d6d', trim:'#3fae4f', snow:false, lights:true, music:'park', burglars:4, rooms:['porch','living','play','kitchen','yard','stairs','garage','secret'] },
    { id:6, name:'Haunted House', short:'Haunt', sky:['#1a1030','#3a2860','#8a6aaa'], wall:'#d8cce8', floor:'#4a3a58', accent:'#7dffb3', trim:'#6a3a8a', snow:false, lights:true, music:'haunt', burglars:3, rooms:['porch','living','kitchen','stairs','bedroom','bath','basement','attic','yard','secret'] },
    { id:7, name:'Secret Laboratory', short:'Lab', sky:['#041828','#0a4a6a','#3dffd4'], wall:'#d8f4ff', floor:'#2a4a6a', accent:'#3dffd4', trim:'#7a5cff', snow:false, lights:true, music:'lab', burglars:4, rooms:['porch','living','kitchen','stairs','basement','attic','garage','secret'] },
  ];

  const ROOMS = {
    porch:    { name:'Front Porch', icon:'🚪', outdoor:true,  objects:['mailbox','wreath','boots','package'] },
    living:   { name:'Living Room', icon:'🛋️', outdoor:false, objects:['tree','sofa','lamp','present'] },
    kitchen:  { name:'Kitchen',     icon:'🍳', outdoor:false, objects:['fridge','oven','cookies','sink'] },
    bedroom:  { name:'Bedroom',     icon:'🛏️', outdoor:false, objects:['bed','closet','teddy','window'] },
    bath:     { name:'Bathroom',    icon:'🛁', outdoor:false, objects:['tub','mirror','duck','towels'] },
    stairs:   { name:'Staircase',   icon:'🪜', outdoor:false, objects:['rail','picture','plant','step'] },
    garage:   { name:'Garage',      icon:'🚗', outdoor:false, objects:['car','tools','bike','boxes'] },
    basement: { name:'Basement',    icon:'📦', outdoor:false, objects:['washer','shelf','chest','bulb'] },
    attic:    { name:'Attic',       icon:'🏠', outdoor:false, objects:['trunk','cobweb','train','window'] },
    yard:     { name:'Backyard',    icon:'🌳', outdoor:true,  objects:['tree','swing','snowman','fence'] },
    play:     { name:'Playroom',    icon:'🧸', outdoor:false, objects:['blocks','train','castle','drum'] },
    secret:   { name:'Secret Room', icon:'🗝️', outdoor:false, objects:['map','chest','gem','switch'] },
  };

  const BURGLARS = [
    { id:'wobble', name:'Wobble', skin:'#f0c8a0', suit:'#3a3a48', hat:'#222', accent:'#ff5d8f', voice:0.7, personality:'nervous' },
    { id:'noodle', name:'Noodle', skin:'#e8b890', suit:'#2a4a3a', hat:'#1a2a22', accent:'#7dff6a', voice:1.15, personality:'goofy' },
    { id:'pickle', name:'Pickle', skin:'#f2d0b0', suit:'#4a2a58', hat:'#2a1838', accent:'#ffd36b', voice:0.9, personality:'bossy' },
    { id:'biscuit', name:'Biscuit', skin:'#d8a878', suit:'#3a2a22', hat:'#1a1410', accent:'#4dc4ff', voice:1.3, personality:'hungry' },
  ];

  const PETS = [
    { id:'none', name:'No pet', icon:'—' },
    { id:'pup', name:'Pudding the Pup', icon:'🐶', help:'sniff' },
    { id:'cat', name:'Socks the Cat', icon:'🐱', help:'pounce' },
    { id:'duck', name:'Bubbles the Duck', icon:'🦆', help:'quack' },
    { id:'owl', name:'Professor Hoot', icon:'🦉', help:'hint' },
  ];

  const COSTUMES = [
    { id:'pjs', name:'Cozy PJs', unlock:0 },
    { id:'hero', name:'Trap Hero', unlock:1 },
    { id:'elf', name:'Helper Elf', unlock:2 },
    { id:'astro', name:'Star Cadet', unlock:4 },
    { id:'wizard', name:'Giggle Wizard', unlock:6 },
  ];

  const HAIRS = ['short','puffs','spikes','bob','curls'];
  const COLORS = ['#ff5d8f','#3a8ee6','#3fae4f','#f5a623','#9b4fd0','#ff7a59'];

  const LEARN = [
    { id:1, name:'Little Explorer', ages:'3–4', letters:true, words:false, spell:false, trace:false, mathMax:10, mul:false },
    { id:2, name:'Junior Defender', ages:'4–5', letters:true, words:false, spell:false, trace:true, mathMax:20, mul:false },
    { id:3, name:'Trap Apprentice', ages:'5–6', letters:true, words:true, spell:true, trace:true, mathMax:20, mul:false },
    { id:4, name:'Master Defender', ages:'6–7', letters:true, words:true, spell:true, trace:true, mathMax:100, mul:false },
    { id:5, name:'Super Genius', ages:'7–8', letters:true, words:true, spell:true, trace:true, mathMax:100, mul:true },
  ];

  const WORDS = {
    1: ['CAT','DOG','SUN','HAT','PIG','BUG'],
    2: ['BALL','DUCK','FISH','STAR','MOON','CAKE'],
    3: ['BANANA','PIE','SLIME','BUBBLE','DUCK','SOCK'],
    4: ['FEATHER','PILLOW','ROBOT','GHOST','TICKLE','PORTAL'],
    5: ['SPAGHETTI','CONFETTI','TORNADO','BACKWARD','HAMSTER','MARSHMALLOW'],
  };

  const SIGHT = ['the','and','you','see','play','trap','home','star','look','come'];

  const CHALLENGES = [
    { id:'c1', title:'Three and Done', text:'Stop 3 burglars using only 3 traps.', world:1, traps:3, burglars:3, need:3 },
    { id:'c2', title:'Kitchen Chaos', text:'Place every trap in the Kitchen.', world:1, room:'kitchen', traps:4, burglars:2, need:2 },
    { id:'c3', title:'No Hands!', text:'Win without tapping a manual trap.', world:2, traps:5, burglars:3, need:3, noManual:true },
    { id:'c4', title:'Chain Champ', text:'Make at least 2 chain reactions.', world:3, traps:5, burglars:3, need:3, chains:2 },
    { id:'c5', title:'Loot Guard', text:'Make burglars drop every stolen snack.', world:4, traps:5, burglars:3, need:3, drops:true },
    { id:'c6', title:'Park Patrol', text:'Scare 4 burglars before the fireworks.', world:5, traps:6, burglars:4, need:4 },
    { id:'c7', title:'Friendly Boo', text:'Use a ghost or toilet trap to win.', world:6, traps:4, burglars:3, need:3, needTrap:['ghost','toilet'] },
    { id:'c8', title:'Lab Escape', text:'Send a burglar through a portal.', world:7, traps:5, burglars:3, need:3, needTrap:['portal'] },
  ];

  const STORIES = {
    1: 'It is Christmas Eve. Two silly burglars, Wobble and Noodle, tiptoe toward the cookie jar. You are the clever kid who stays home. Time to decorate the house with giggle-powered traps!',
    2: 'The Giant Mansion has secret passages and squeaky stairs. Pickle heard there is a golden rubber duck in the attic. Stop the crew before they find it!',
    3: 'The toy store closed for the night, but the toys did not. Burglars want the magical train. The stuffed animals are counting on you.',
    4: 'The Grand Giggle Hotel is full of rolling luggage and sleepy guests. Keep the lobby snacks safe from Biscuit, who is always hungry.',
    5: 'The amusement park lights are blinking. Burglars want the giant balloon. Carnival games, roller coasters, and you.',
    6: 'The haunted house is full of friendly ghosts and talking furniture. The burglars are more scared than you are. Help the ghosts send them packing.',
    7: 'The secret laboratory hums with portals and dancing robots. One last crew wants the shrink ray. Show them what a clever kid can invent.',
  };

  const JOKES = [
    'Did you hear about the burglar who stole a calendar? He got twelve months.',
    'Why did the cookie go to the doctor? It felt crummy.',
    'What do you call a snowman in July? A puddle.',
    'Why was the belt arrested? It held up a pair of pants.',
    'I used to be a banker, but I lost interest.',
  ];

  const REACTIONS = {
    feather: ['BAWK! I am a chicken now!', 'Cluck cluck! Where are my eggs?', 'These feathers tickle my elbows!'],
    bubble:  ['I am a floating meatball!', 'Somebody pop— wait, do not pop me!', 'I can see my house from here!'],
    spaghetti:['I am the Spaghetti Monster!', 'Do I need meatballs or a napkin?', 'Mama mia, I am pasta!'],
    robot:   ['I cannot stop dancing!', 'My hips have a mind of their own!', 'Is this the robot or the potato?'],
    slime:   ['My footprints are glowing!', 'I am a walking night-light!', 'Squelch. Squelch. Squelch.'],
    music:   ['Disco burglar, coming through!', 'Who turned on the party?', 'I did not skip leg day for this!'],
    pie:     ['Mmm. Wait. This is my FACE.', 'Do I get a fork?', 'Creamy justice!'],
    banana:  ['Who put a banana THERE?', 'I meant to do a split!', 'Gravity is a prankster.'],
    ghost:   ['NOPE NOPE NOPE!', 'I believe in ghosts now!', 'Friendly? FRIENDLY?!'],
    toilet:  ['The toilet just judged me.', 'It said I need a hobby.', 'Flush of shame!'],
    argue:   ['This is YOUR fault, Wobble!', 'My fault? You packed the rubber chicken!', 'Next time we rob a salad.'],
    glove: ['My hat is in another room!', 'That glove has opinions!', 'I did not order a punch!'],
    balloon: ['I am a walking puddle!', 'Who threw the sky at me?', 'Sploosh! My socks are swimming!'],
    ball: ['Boing! I am a basketball!', 'The ball started it!', 'I can see my shoes from here!'],
    confetti: ['Is it my birthday? Wait, no!', 'Party foul! Party FOUL!', 'I am wearing the decorations!'],
    string: ['I am a walking craft project!', 'Get this noodle off my nose!', 'Sticky! Sticky! Sticky!'],
    ducks: ['Quack attack! Quack ATTACK!', 'The ducks have formed a union!', 'I slipped on a duck!'],
    pillow: ['Soft! But also FAST!', 'Pillow fight gone wrong!', 'I lost to a cushion!'],
    snowball: ['Winter is rude!', 'I am a snow cone now!', 'Cold! Cold! Cold!'],
    whoopee: ['That was NOT me!', 'Excuse me, floor!', 'My shoes jumped off!'],
    snowman: ['The snowman blinked!', 'He is on THEIR team!', 'Frosty is a snitch!'],
    popcorn: ['Movie night ambush!', 'Pop! Pop! In my ears!', 'I smell like a cinema!'],
    paint: ['I am a rainbow now!', 'Who painted my face?', 'Abstract art attack!'],
    retreat: ['I QUIT! I QUIT!', 'Nope! Back to the car!', 'My courage went on vacation!'],
  };

  const OBJECT_FUN = {
    mailbox:'The mailbox burps out a coupon for extra sprinkles.',
    wreath:'The wreath winks. A hidden coin falls out.',
    boots:'Tiny bells jingle. Something shiny is in the left boot.',
    package:'The present rattles... it is a whoopee cushion. Classic.',
    tree:'The tree lights blink your name in Morse... just kidding, they blink STARS.',
    sofa:'You find a coin in the couch cushions. And a crayon.',
    lamp:'The lamp flickers a secret pattern: long, short, long.',
    present:'A jack-in-the-box pops out and giggles.',
    fridge:'The fridge hums a song. There are cookies. Of course.',
    oven:'Warm cookie smell. A timer dings for no reason.',
    cookies:'One cookie is missing a bite. Suspicious. Delicious.',
    sink:'Bubbles! A rubber duck is wearing sunglasses.',
    bed:'You bounce. The pillow hides a star sticker.',
    closet:'A sock monster peeks out and waves.',
    teddy:'Teddy says, "I guarded the room. Mostly."',
    window:'Snow taps the glass. A burglar-shaped snow angel is outside.',
    tub:'The tub is full of bubble mountains.',
    mirror:'Your reflection gives you a thumbs up.',
    duck:'Squeak! The duck is the real boss of this bathroom.',
    towels:'A towel fort. Cozy. Strategic.',
    rail:'You slide the rail. Wee!',
    picture:'The portrait eyes follow you. Then it sneezes.',
    plant:'The plant grows a tiny trumpet and toots.',
    step:'The third step squeaks a secret note.',
    car:'The car horn plays a tiny fanfare.',
    tools:'A wrench spins like a helicopter.',
    bike:'The bell rings. Adventure!',
    boxes:'A box of decorations. And one confused rubber duck.',
    washer:'The washer dances during spin cycle.',
    shelf:'Jars of pickles. One pickle is wearing a hat.',
    chest:'Old costumes! A cape flutters.',
    bulb:'The bulb blinks SOS, then LOL.',
    trunk:'Maps, marbles, and a ticket to nowhere.',
    cobweb:'A spider offers you a high-five. Gently.',
    train:'The toy train circles and toots.',
    blocks:'The blocks spell GO.',
    castle:'A tiny flag waves from the block castle.',
    drum:'Boom boom! The burglars will hear that. Good.',
    swing:'The swing creaks a lullaby.',
    glove: ['My hat is in another room!', 'That glove has opinions!', 'I did not order a punch!'],
    balloon: ['I am a walking puddle!', 'Who threw the sky at me?', 'Sploosh! My socks are swimming!'],
    ball: ['Boing! I am a basketball!', 'The ball started it!', 'I can see my shoes from here!'],
    confetti: ['Is it my birthday? Wait, no!', 'Party foul! Party FOUL!', 'I am wearing the decorations!'],
    string: ['I am a walking craft project!', 'Get this noodle off my nose!', 'Sticky! Sticky! Sticky!'],
    ducks: ['Quack attack! Quack ATTACK!', 'The ducks have formed a union!', 'I slipped on a duck!'],
    pillow: ['Soft! But also FAST!', 'Pillow fight gone wrong!', 'I lost to a cushion!'],
    snowball: ['Winter is rude!', 'I am a snow cone now!', 'Cold! Cold! Cold!'],
    whoopee: ['That was NOT me!', 'Excuse me, floor!', 'My shoes jumped off!'],
    snowman: ['The snowman blinked!', 'He is on THEIR team!', 'Frosty is a snitch!'],
    popcorn: ['Movie night ambush!', 'Pop! Pop! In my ears!', 'I smell like a cinema!'],
    paint: ['I am a rainbow now!', 'Who painted my face?', 'Abstract art attack!'],
    snowman:'The snowman tips his hat. He is on your team.',
    fence:'A mitten is stuck on the fence. Yours? Maybe.',
    map:'The map shows a room that is not on any blueprint.',
    gem:'A candy gem. It sparkles like a real one.',
    switch:'Click. Somewhere, a secret door sighs open.',
  };

  const DECOR = [
    { id:'lights', name:'Twinkle Lights', cost:20 },
    { id:'garland', name:'Pine Garland', cost:18 },
    { id:'rug', name:'Star Rug', cost:16 },
    { id:'poster', name:'Hero Poster', cost:14 },
    { id:'plant', name:'Giggle Plant', cost:12 },
    { id:'trophy', name:'Trap Trophy', cost:30 },
  ];

  const ABILITIES = [
    { id:'peek', name:'Burglar Peek', cost:40, desc:'See the path before placing traps.' },
    { id:'double', name:'Double Coin', cost:50, desc:'Earn extra coins on a win.' },
    { id:'freeze', name:'Kid Freeze', cost:60, desc:'Pause burglars for a moment.' },
    { id:'magnet', name:'Loot Magnet', cost:45, desc:'Stolen snacks fly back faster.' },
  ];

  /* Milestone 1: Christmas House only. Other worlds/traps appear as Coming Soon teasers. */
  const PLAYABLE = ['banana','pie','glove','balloon','bubble','ball','confetti','feather','string','ducks','pillow','spaghetti','snowball','slime','whoopee','snowman','popcorn','paint'];
  const HOUSE = ['porch','living','kitchen','stairs','bedroom','play','bath','yard','secret'];
  const LEVELS = [
    { id:1, name:'Cookie Watch', rooms:['porch','living','kitchen','stairs','bedroom','play'], path:['porch','living'], burglars:['wobble'], pads:3, traps:['banana','pie','slime','whoopee'], speed:0.72, story:'Wobble wants the cookies. Show him the porch is a giggle zone!' },
    { id:2, name:'Two Left Feet', rooms:['porch','living','kitchen','stairs','bedroom','play'], path:['porch','living','kitchen'], burglars:['wobble','noodle'], pads:4, traps:['banana','pie','slime','balloon','confetti'], speed:0.78, story:'Noodle tags along. He thinks he is sneaky. He is not.' },
    { id:3, name:'Stair Scare', rooms:['porch','living','kitchen','stairs','bedroom','play'], path:['porch','living','stairs','bedroom'], burglars:['wobble','noodle'], pads:5, traps:['banana','pie','glove','ball','snowball'], speed:0.82, story:'They heard there is a teddy upstairs. The stairs have other plans.' },
    { id:4, name:'Kitchen Raid', rooms:['porch','living','kitchen','stairs','bedroom','play','bath'], path:['porch','kitchen','living','stairs'], burglars:['noodle','wobble'], pads:5, traps:['pie','spaghetti','popcorn','paint','balloon'], speed:0.86, story:'The cookie jar is humming. Defend the kitchen with snacks of justice.' },
    { id:5, name:'Playroom Panic', rooms:['porch','living','kitchen','stairs','bedroom','play','bath'], path:['living','play','stairs','bedroom'], burglars:['wobble','noodle'], pads:6, traps:['ball','pillow','ducks','string','confetti'], speed:0.9, story:'The toys are on your team. Mostly. The ducks are very excited.' },
    { id:6, name:'Bubble Bath', rooms:['porch','living','kitchen','stairs','bedroom','play','bath'], path:['stairs','bath','bedroom','living'], burglars:['wobble','noodle'], pads:6, traps:['bubble','slime','whoopee','feather','paint'], speed:0.92, story:'A rubber duck saw everything. Time for bubbles and feathers.' },
    { id:7, name:'Snow Day', rooms:['yard','porch','living','kitchen'], path:['yard','porch','living','kitchen'], burglars:['noodle','wobble'], pads:6, traps:['snowball','snowman','banana','glove','balloon'], speed:0.96, story:'They came through the backyard. The snowman has been waiting all year.' },
    { id:8, name:'Chain Reaction', rooms:['porch','living','kitchen','stairs','play'], path:['porch','living','stairs','play','kitchen'], burglars:['wobble','noodle'], pads:7, traps:['banana','ball','glove','pillow','ducks','snowball'], speed:1.0, story:'Line up the slips, boings, and launches. Make them bump into the next surprise!' },
    { id:9, name:'Secret Socks', rooms:['living','stairs','bedroom','bath','secret'], path:['living','stairs','bedroom','secret'], burglars:['wobble','noodle'], pads:7, traps:['feather','spaghetti','bubble','pillow','string','paint'], speed:1.04, story:'A hidden door! The sock collection must never fall into the wrong laundry.' },
    { id:10, name:'Christmas Eve Finale', rooms:['yard','porch','living','kitchen','stairs','bedroom','play','bath'], path:['yard','porch','living','kitchen','stairs','bedroom'], burglars:['wobble','noodle'], pads:8, traps:PLAYABLE, speed:1.08, story:'The whole house twinkles. Wobble and Noodle brought a bigger sack. You brought better traps.' },
  ];

  const COURAGE = {
    banana:28, pie:32, glove:36, balloon:22, bubble:40, ball:30, confetti:18, feather:26,
    string:22, ducks:32, pillow:30, spaghetti:26, snowball:32, slime:22, whoopee:24,
    snowman:42, popcorn:18, paint:20,
  };
  const REACT = {
    banana:'slip', pie:'splat', glove:'launch', balloon:'splat', bubble:'float', ball:'launch',
    confetti:'flail', feather:'chicken', string:'flail', ducks:'launch', pillow:'launch',
    spaghetti:'pasta', snowball:'launch', slime:'slip', whoopee:'jump', snowman:'boo',
    popcorn:'flail', paint:'splat',
  };
  TRAPS.forEach(t => {
    t.playable = PLAYABLE.indexOf(t.id) >= 0;
    t.pic = t.id;
    t.courage = COURAGE[t.id] || 20;
    t.react = REACT[t.id] || 'flail';
  });

  return { TRAPS, WORLDS, ROOMS, BURGLARS, PETS, COSTUMES, HAIRS, COLORS, LEARN, WORDS, SIGHT, CHALLENGES, STORIES, JOKES, REACTIONS, OBJECT_FUN, DECOR, ABILITIES, PLAYABLE, HOUSE, LEVELS, COURAGE, REACT };
})();
