// Compact anagram-rich English word list for instant client-side checking.
const RAW_WORDS = `
a act actor alert alerting aligned all alter altering angel angle ant arc are art arts
ate baker bale bare bared barn bat bay bear beard beat belt bend best beta bite
bleat blue board boat bone bore bread break calm came cane canoe care caret cart
case cast cat cater cave cheap cheat chin cine cinema clam clap clean clear clip
close coat code coin cold come cone cope core cost coat crate cream create crew
crop crow dale dame danger dare dark dart date deal dealing dean dear debt deck
deep deer delta demo dent diary dice diet dime dine dire dirt dive dock does dog
done door dose dot dove down drab drag draw drawer dream drip drop drum dual
dusk dust each ear earn earth east eat echo edge edit emit enlist evil face fact
fade fail fair fake fall fame fare farm fast fate fear feat feel feet felt fern
file fill film find finder fine fire firm fish fist five flame flare flat flaw
flea fled flew flex flip flow foam fold folk fond food fool foot ford fore fork
form fort foul four fowl frame free fret friend frog from fuel full fume fund
fuse gale game gape garden gate gave gaze gear germ gift gild gilt girl give
glad glean glee glen glib glow glue gnat gnaw goal goat gold gone good gore gown
grab gram grand grant grape graph grasp grass grate grave gray great greed green
greet grew grid grim grin grip grit grow grub gulf gull gulp gust hack hail hair
hale half hall halo halt hand hang hard hare hark harm harp hart hash haste hate
hater haul have hawk haze head heal heap hear heart heat heed heel heir held
hell helm help hemp herb herd here hero hide high hike hill hilt hind hint hire
hive hoard hold hole home hone hood hoof hook hoop hope horn hose host hour howl
huge hulk hull hump hung hunt hurl hurt hush hymn ice iceman icon idea idle idol
inch into iron isle item jade jail jam jar jaw jazz jean jest jet jib jig job
jog join joke jolt jot joy judge jug jump jumps june junk jury just keen keep
kelp kept kern key kick kid kill kiln kilo kind king kiss kite knack knee knew
knit knob knot know lace lack lad lade lady laid lain lair lake lamb lame lamp
land lane lap lard large lark lash lass last late lath laud lava lawn laws lay
lazy lead leading leaf leak lean leap learn lease leash least leave ledge left
leg lend lens lent less lest let letter liar lice lick lid lie life lift like
lily limb lime limes limp line linger link lint lion lip lisp list listen lit
live load loaf loam loan lobe lock lode loft log lone long look loom loop loot
lord lore lose loss lost lot loud lout love low luck lull lump lung lure lurk
lush lust lute lynx mace made mage maid mail main make male mall malt mane many
map mar march mare mark mars mart mash mask mass mast mate math maul maze mead
meal mean meat meek meet meld melt memo mend menu mere mesh mess meta mete mice
midst mien mild mile miles milk mill mime mind mine mint mire mirth miss mist
mite mitt moan moat mock mode mold mole molt monk mood moon moor moot mope more
morn moss most mote moth mould mound mount mourn mouse mouth move mow much muck
muff mule mull mump muse mush musk must mute mutt myth nag nail name nape nap
nave navy near neat neck need neon nerd nest net new news newt next nib nice
nick night nil nine nip nit node nod noise none noon norm nose nosy not note
notes noun nova now nub nude nuke null numb nut oar oat oath obey odd ode odor
off oft ogre oil okay old olive omen omit once one onset onto onus ooze opal
open opt opts oral orb ore organ other otter ouch our out oval oven over owe
owl own pace pack pact pad page paid pail pain pair pale pall palm pan pane
pang pant papa pare park parse part pass past pat pate path pave paw pawn pay
pea peace peak peal pear pears peas peat peck peek peel peels peep peer pelt
pen pend pent pep per perk perm pert pest pet pew phase phd phone photo piano
pick pied pier pig pike pile pill pimp pine ping pink pint pipe pique pit pith
pity pivot pixel pizza place plaid plain plan plane planet plank plant plate
platen play plaza plea plead pleat pled plod plop plot plow ploy plug plum
plumb plume plump plus plush ply poach pock pod poem poet point poise poke pole
poll polo pomp pond pone pony pool poop poor pope pore pork porn port pose
post posy pot pots pour pout powder power pram pray prep press prey price prick
pride prim prime print prior prism prize pro probe prod prom prone prong proof
prop prose proud prove prowl prune pry psalm pub puck puff pug puke pull pulp
pulse puma pump pun punch punk punt puny pup pupil pure purge purl purr purse
push puss put putt pyre quad quaff quail quake qualm quart quartz quasi quay
queen queer quell query quest queue quick quid quiet quill quilt quip quirk
quit quite quiz quota quote race rack radar radio radish raft rag rage raid
rail rain raise rake rally ram ramp ran ranch rand rang range rank rant rap
rape rapid rapt rare rash rasp rat rate ratio rats rave raw ray raze razor
reach react read ready real realm ream reap reaps rear rearm rebel rebut recap
recur red reed reef reek reel ref refer regal reign rein relay relic rely
remit renal rend renew rent repay repel reply repo reset resin rest retch
retro retry reuse revel revue rhino rhyme rib rice rich rick rid ride ridge
rife riff rift rig right rigid rigor rile rill rim rime rind ring rink rinse
riot rip ripe ripen rise risk rite rival river rivet road roam roan roar roast
rob robe robin robot rock rod rode rogue role roll romp roof rook room roost
root rope rose rosy rot rota rote rotor rouge rough round rouse rout route
rove row royal rub rubber ruby ruck rudder rude rue ruff rug ruin rule rump
run rune rung runt ruse rush rusk rust rut saber sable sack sad saddle safe
sag saga sage sago said sail saint sake sale salon salt same sand sane sang
sank sap sardine sash sat sate satin sauce saucy sauna save savor saw sax say
scab scald scale scalp scam scan scar scare scarf scary scat scene scent
schism school scoff scold scone scoop scoot scope score scorn scour scout
scowl scrag scram scrap scrawl scream screech screen screw scribe scrim scrip
scroll scrub scruff scrum scuba scud scuff scull scum sea seal seam sear
search season seat sec sect sedge see seed seek seem seen seep seer seize
self sell semi send sense sent sepal sepia septa sequel serf serge serif serum
serve set settle seven sever sew sex shack shad shade shady shaft shag shake
shaky shale shall sham shame shank shape shard share shark sharp shave shawl
she sheaf shear shed sheen sheep sheer sheet shelf shell sheriff shield shift
shill shim shin shine shiny ship shirk shirt shoal shock shod shoe shoo
shoot shop shore shorn short shot shout shove show shown showy shred shrew
shriek shrift shrill shrimp shrine shrink shrub shrug shuck shudder shuffle
shun shunt shush shut shy sibyl sick side sidle siege sieve sift sigh sight
sigma sign signal silence silent silk silky sill silly silo silt silver similar
simple simply sin since sine sinew sing singe single sink sip sir sire siren
sit site sixth sixty size skate skeet skein sketch skew ski skid skiff skill
skim skimp skin skip skirt skit skulk skull skunk sky slab slack slag slain
slake slam slang slant slap slash slat slate slave slay sled sleek sleep sleet
slept slice slick slid slide slime slimy sling slink slip slit slob sloe slog
slop slope slosh slot sloth slouch slough slow sludge slug slum slump slung
slunk slur slurp slush sly smack small smart smash smear smell smelt smile
smirk smite smith smock smoke smoky smote snack snafu snag snail snake snaky
snap snare snarl snatch sneak sneer snide sniff snip snipe snitch snob snoop
snooze snore snort snout snow snowy snub snuff snug soak soap soapy soar sob
sober sock sod soda sofa soft soggy soil solar sold sole solid solo solve
some son sonar song sonic soon soot soothe sop sore sorry sort sot soul sound
soup sour source souse south sow space spade span spank spar spare spark
spasm spat spate spawn spay speak spear spec speck sped speed spell spend
spent sperm spew spice spicy spider spike spiky spill spin spinal spine spiny
spire spite splat splay spleen splice splint split spoil spoke spoof spook
spool spoon spoor spore sport spot spout sprain sprang sprawl spray spree
sprig spring sprint sprite sprout spruce spry spud spume spun spunk spur
spurn spurt spy squad squat squaw squeak squeal squeeze squid squint squire
squirm squirt stab stack staff stag stage stagy staid stain stair stake stale
stalk stall stamp stand stank star starch stare stark start stash state stave
stay stead steak steal steam steed steel steep steer stein stem step stereo
stern stew stick stiff stile still stilt sting stink stint stir stoat stock
stoic stoke stole stomp stone stony stood stool stoop stop store stork storm
story stout stove stow strap straw stray streak stream street stress strew
strict stride strife strike string strip stripe strive strobe strode stroke
stroll strong strop strove struck strum strung strut stub stuck stud study
stuff stump stun stung stunk stunt style suave sub such suck suds sue suede
sugar suit suite sulk sulky sully sum sumo sump sun sung sunk sunny sup super
sure surf surge surly sushi swab swag swain swallow swam swamp swan swap
swarm swash swath sway swear sweat sweep sweet swell swept swerve swift swig
swill swim swine swing swipe swirl swish swiss switch swivel swoon swoop
sword swore sworn swung sylph symbol sync synod syrup tab tabby table taboo
tacit tack tacky taco tact tad tag tail taint take taken takes tale talk
tall tally talon tame tamp tan tang tango tangy tank tap tape taper tapir
taps tar tardy tare tariff tarp tarry tars tart task tassel taste tasty tat
tatter taunt taupe taut tavern tawdry tawny tax taxi tea teach teak teaks
teal team tear tease teat tech teddy teem teen teeth tell tempo tempt ten
tend tenet tenor tense tent tenth tepid term tern terse test tether text
than thank that thaw the theft their them theme then thence there thermal
these thesis they thick thief thigh thin thine thing think third thirst
thirty this thistle thong thorn those though thought thousand thrall thrash
thread threat three threw thrice thrift thrill thrive throat throb throes
throne throng throttle through throw thrum thrush thrust thud thug thumb
thump thus thwart thyme tiara tibia tick ticket tidal tide tidy tie tier tiff
tiger tight tilde tile till tilt timber time timid tin tine tinge tingy tinsel
tint tiny tip tipsy tirade tire tissue titan tithe title toad toast today
toddle toe toffee toga together toil token told toll tomb tome ton tonal tone
tones tong tonic tonight tonsil too took tool toot tooth top topaz topic tops
torch tore torn torso tort torte torus toss tot total tote totem touch tough
tour tout tow toward towel tower town toxic toxin toy trace track tract trade
trail train trait tramp trance trap trash trauma travel trawl tray tread treat
treble tree trek trend tress triad trial tribe trick tried trier trifle trig
trill trim trio trip tripe trite troll tromp troop trope trot troth trouble
trough troupe trout trove trow truce truck trudge true truffle truly trump
trunk truss trust truth try tryst tub tuba tube tuck tuft tug tulip tulle
tumble tummy tumor tuna tune tunic tunnel turban turbo turf turgid turkey
turmoil turn turnip turret turtle tusk tussle tutor tutu tux twain twang tweak
tweed tweet twelve twenty twice twig twill twin twine twinge twirl twist twit
two tycoon tyke type typo tyrant udder ugh ugly ulcer ultra umber umbra umpire
unable unarm unbar unbend unbind unborn unbound uncage uncanny unclear uncle
uncoil uncork uncut under undo undue unduly uneasy uneven unfair unfit unfold
unfurl unglue unhand unholy unify union unique unit unite unity unjust unkind
unlace unlash unless unlike unlink unload unlock unmask unpack unpaid unplug
unread unreal unreel unrest unripe unroll unruly unsafe unsaid unsay unseal
unseen unset unsung untidy untie until untold untrue untuck unused unveil
unwary unwell unwind unwise unwrap up upbeat update upend upgrade uphold
upkeep upland uplift upon upper upright uproar uproot upset upshot upside
upstage upstairs upstart uptown upturn upward urban urchin urge urgent urine
urn us usage use useful usher usual usurp usury utensil uterus utility utmost
utter uvula vacant vacate vacuum vagary vagrant vague vain vale valet valid
valor value valve vamp van vane vanish vanity vantage vapid vapor variable
variant variety various varnish vary vase vast vat vault vaunt veal vector
veer vegan veil vein veldt vellum velour velvet venal vend vendor veneer venom
vent venue venus verb verbal verdict verge verify verily verity vermin vernal
verse version versus vertex vertical verve very vessel vest vestige vet veto
vex via viable viaduct vial viand vibe vibrant vibrate vicar vice vicinity
vicious victim victor video vie view vigil vigor vile villa village villain
vim vine vinegar vintage vinyl viola violate violet violin viper viral vireo
virgin virile virtual virtue virus visa visage viscous vise vision visit visor
vista visual vital vivid vixen vizier vocal vodka vogue voice void voile
volatile volcano volley volt volume vomit voodoo voracious vortex vote vouch
vow vowel voyage vulgar vulture vying wacko wacky wad waddle wade wafer
waffle waft wag wage wager wagon waif wail wain waist wait waive wake wale
walk wall wallet wallop wallow walnut walrus waltz wan wand wander wane want
war ward warden warder ware warm warmth warn warp warrant warren wart wary
wash wasp waste watch water wattle wave waver wavy wax waxy way weak weal
wealth wean weapon wear weary weasel weather weave web wed wedge wee weed
week ween weep weevil weft weigh weight weird weir weld welfare well welsh
welt wen wench wend went wept were west wet whack whale wharf what wheat wheel
wheeze whelk whelm whelp when whence where whereas whereby wherein whereof
whet whether whey which whiff while whim whine whiny whip whir whirl whisk
whisker whisky whisper whist whit white whither whittle whiz who whoever whole
whom whoop whoosh whore whorl whose why wick wicked wicker wicket wide widen
widow width wield wife wig wiggle wigwam wild wile will willow wilt wily wimp
win wince winch wind window windy wine wing wink winner winnow wino winter
wintry wipe wire wiry wisdom wise wish wisp wispy wistful wit witch with
wither withhold within without witness witty wive wizard woah wobble woe
woeful wok woke wold wolf woman womb won wonder wont woo wood wooden woofer
wool woolen woolly woozy word wordy wore work world worm worn worry worse
worship worst worth worthy would wound wove woven wow wrack wrath wreak wreath
wreck wren wrench wrest wretch wriggle wring wrinkle wrist writ write writhe
wrong wrote wroth wrung wry yacht yahoo yak yam yank yap yard yarn yarrow yaw
yawl yawn yea yeah year yearn yeast yell yellow yelp yen yep yes yesterday
yet yew yield yip yodel yoga yogi yogurt yoke yokel yolk yonder yore you
young your yours youth yowl yucca yuck yule yummy yurt zany zap zeal zealot
zebra zebu zero zest zesty zigzag zilch zinc zing zinnia zip zipper zit zither
zodiac zombie zone zoo zoom zucchini
`
  .trim()
  .split(/\s+/);

export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const DICTIONARY_SET = new Set<string>();
const ANAGRAM_INDEX = new Map<string, string[]>();

export function lettersOnly(input: string): string {
  return input.toLowerCase().replace(/[^a-z]/g, '');
}

export function getSignature(input: string): string {
  return lettersOnly(input).split('').sort().join('');
}

for (const raw of RAW_WORDS) {
  const word = raw.toLowerCase();
  if (!word) continue;
  if (!DICTIONARY_SET.has(word)) {
    DICTIONARY_SET.add(word);
    const sig = getSignature(word);
    const bucket = ANAGRAM_INDEX.get(sig);
    if (bucket) {
      bucket.push(word);
    } else {
      ANAGRAM_INDEX.set(sig, [word]);
    }
  }
}

export function isKnownWord(input: string): boolean {
  const trimmed = input.trim().toLowerCase();
  if (!trimmed || /[^a-z]/.test(trimmed)) return false;
  return DICTIONARY_SET.has(trimmed);
}

export function findAnagrams(input: string): string[] {
  const sig = getSignature(input);
  if (sig.length < 2) return [];
  const matches = ANAGRAM_INDEX.get(sig) ?? [];
  return [...matches].sort();
}

export function isPalindrome(input: string): boolean {
  const clean = lettersOnly(input);
  if (clean.length < 3) return false;
  return clean === clean.split('').reverse().join('');
}

export interface PangramAnalysis {
  usedLetters: Set<string>;
  missingLetters: string[];
  uniqueCount: number;
  totalLetters: number;
  isPangram: boolean;
  isPerfectPangram: boolean;
}

export function analyzePangram(input: string): PangramAnalysis {
  const clean = lettersOnly(input).toUpperCase();
  const usedLetters = new Set<string>();
  for (const ch of clean) {
    usedLetters.add(ch);
  }
  const missingLetters = ALPHABET.filter((ch) => !usedLetters.has(ch));
  const uniqueCount = usedLetters.size;
  const totalLetters = clean.length;

  return {
    usedLetters,
    missingLetters,
    uniqueCount,
    totalLetters,
    isPangram: uniqueCount === 26,
    isPerfectPangram: uniqueCount === 26 && totalLetters === 26,
  };
}
