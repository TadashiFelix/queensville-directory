/*
  Search vocabulary for the directory.

  Each entry turns everyday words ("triggers") a resident might type into the
  service words ("terms") that businesses use. Example: someone types
  "my toilet is leaking" -> matches the Plumbing entry -> the site searches for
  "plumber plumbing" as well.

  To improve search, add triggers here, or add words to a business's
  "Search Keywords" field in Airtable. You don't need to touch app.js.
*/
window.SEARCH_NEEDS = [
  { need: "Plumbing", terms: ["plumber", "plumbing"],
    triggers: ["plumber", "plumbing", "leak", "leaking", "leaky", "pipe", "burst pipe", "toilet", "drain", "clogged", "clog", "faucet", "tap", "sink", "water heater", "hot water", "sump pump", "flooded basement", "flooding", "backed up"] },
  { need: "Electrical", terms: ["electrician", "electrical"],
    triggers: ["electrician", "electric", "electrical", "light", "lights", "lighting", "outlet", "plug", "breaker", "panel", "wiring", "power", "no power", "pot light", "pot lights", "ev charger", "light switch", "generator"] },
  { need: "Appliance repair", terms: ["appliance", "appliance repair"],
    triggers: ["fridge", "refrigerator", "freezer", "washer", "washing machine", "dryer", "dishwasher", "oven", "stove", "range", "microwave", "appliance", "appliances", "ice maker"] },
  { need: "Heating & cooling", terms: ["hvac", "furnace", "heating", "air conditioning"],
    triggers: ["furnace", "ac", "a/c", "air conditioner", "air conditioning", "heating", "cooling", "heat pump", "hvac", "no heat", "thermostat", "ductwork", "boiler"] },
  { need: "Roofing", terms: ["roofing", "roofer", "roof"],
    triggers: ["roof", "roofer", "roofing", "shingles", "eavestrough", "eavestroughs", "gutter", "gutters", "roof leak"] },
  { need: "Handyman", terms: ["handyman"],
    triggers: ["handyman", "odd job", "odd jobs", "mount tv", "tv mounting", "shelves", "door", "fence", "deck", "small repairs", "honey do"] },
  { need: "Painting & drywall", terms: ["painting", "painter", "drywall"],
    triggers: ["paint", "painter", "painting", "drywall", "wall", "walls", "ceiling", "hole in wall", "repaint", "stain"] },
  { need: "Cleaning", terms: ["cleaning", "cleaner"],
    triggers: ["clean", "cleaning", "cleaner", "cleaners", "maid", "house cleaning", "deep clean", "move out clean", "office cleaning"] },
  { need: "Junk removal", terms: ["junk removal", "cleanout", "junk"],
    triggers: ["junk", "garbage", "trash", "clutter", "declutter", "haul", "haul away", "old furniture", "cleanout", "clean out", "dumpster", "bin rental"] },
  { need: "Landscaping & lawn", terms: ["landscaping", "lawn", "landscaper"],
    triggers: ["lawn", "grass", "garden", "yard", "landscaping", "landscaper", "interlock", "patio", "trees", "tree", "mowing", "weeds", "sod", "backyard"] },
  { need: "Snow removal", terms: ["snow removal", "snow plowing", "snow"],
    triggers: ["snow", "plow", "plowing", "plough", "shovel", "shovelling", "ice", "salting"] },
  { need: "Driveways & paving", terms: ["driveway", "asphalt", "sealing"],
    triggers: ["driveway", "asphalt", "sealing", "sealcoat", "potholes", "paving", "cracked driveway"] },
  { need: "Pest control", terms: ["pest control", "insects", "mosquito"],
    triggers: ["pest", "pests", "bugs", "bug", "mosquito", "mosquitoes", "ants", "wasps", "wasp nest", "mice", "mouse", "rats", "rodents", "ticks", "insects", "spiders", "exterminator"] },
  { need: "Computer & IT help", terms: ["it support", "computer", "network"],
    triggers: ["computer", "laptop", "pc", "mac", "wifi", "wi-fi", "internet", "network", "printer", "virus", "it support", "tech support", "server", "slow computer"] },
  { need: "Phone repair", terms: ["cellphone", "phone repair", "cell phone"],
    triggers: ["phone screen", "cracked screen", "broken phone", "cell phone", "cellphone", "iphone", "samsung", "phone battery", "phone repair", "phone plan"] },
  { need: "Real estate", terms: ["realtor", "real estate"],
    triggers: ["realtor", "real estate", "real estate agent", "buy a house", "buy a home", "sell my house", "sell my home", "sell house", "home value", "house value", "condo", "listing", "moving", "first home"] },
  { need: "Mortgages", terms: ["mortgage"],
    triggers: ["mortgage", "refinance", "heloc", "home loan", "mortgage renewal", "pre-approval", "preapproval"] },
  { need: "Legal help", terms: ["legal", "lawyer", "paralegal"],
    triggers: ["lawyer", "legal", "paralegal", "ticket", "speeding", "traffic ticket", "court", "sue", "charged", "licence suspended", "license suspended"] },
  { need: "Eye care", terms: ["optometrist", "eye", "optometry"],
    triggers: ["eye", "eyes", "glasses", "contacts", "contact lenses", "vision", "blurry", "optometrist", "eye exam", "eye doctor", "dry eyes"] },
  { need: "Teeth & smile", terms: ["teeth", "whitening", "dental"],
    triggers: ["teeth", "tooth", "smile", "whitening", "dentist", "dental", "stained teeth"] },
  { need: "Physio, chiro & massage", terms: ["physiotherapy", "chiropractor", "massage"],
    triggers: ["back pain", "neck pain", "pain", "sore", "injury", "injured", "physio", "physiotherapy", "chiropractor", "chiro", "massage", "acupuncture", "rmt", "sprain", "posture", "sciatica"] },
  { need: "Counselling & mental health", terms: ["counselling", "therapist", "social work"],
    triggers: ["anxiety", "depression", "stress", "stressed", "therapy", "therapist", "counselling", "counseling", "counsellor", "counselor", "grief", "mental health", "burnout", "talk to someone"] },
  { need: "Naturopathic & holistic", terms: ["naturopath", "naturopathic", "holistic"],
    triggers: ["naturopath", "naturopathic", "holistic", "natural medicine", "supplements", "hormones", "gut health", "digestion", "fatigue", "tired all the time"] },
  { need: "Catering & party food", terms: ["catering", "charcuterie"],
    triggers: ["catering", "caterer", "party food", "platter", "platters", "charcuterie", "event food", "grazing table"] },
  { need: "Restaurants & cafes", terms: ["restaurant", "cafe", "food"],
    triggers: ["restaurant", "food", "eat", "lunch", "dinner", "breakfast", "cafe", "coffee", "takeout", "bakery"] },
  { need: "Gifts & treats", terms: ["gift", "candy", "chocolate"],
    triggers: ["gift", "gifts", "candy", "chocolate", "sweets", "treats", "party favours", "party favors", "gift basket"] },
  { need: "Tattoos", terms: ["tattoo"],
    triggers: ["tattoo", "tattoos", "ink", "tattoo artist"] },
  { need: "Design & photography", terms: ["graphic design", "photography", "logo"],
    triggers: ["logo", "graphic design", "designer", "photographer", "photos", "photography", "headshots", "flyer", "branding", "brochure"] },
  { need: "Websites & marketing", terms: ["website", "automation", "marketing"],
    triggers: ["website", "web design", "web developer", "marketing", "seo", "social media", "automation", "ai", "chatbot", "online booking"] },
  { need: "Travel", terms: ["travel", "vacation", "cruise"],
    triggers: ["vacation", "trip", "cruise", "travel", "travel agent", "resort", "all inclusive", "honeymoon", "holiday"] },
  { need: "Hair & beauty", terms: ["hair", "salon", "beauty"],
    triggers: ["haircut", "hair", "nails", "manicure", "salon", "barber", "makeup", "lashes", "spa", "waxing", "brows"] },
  { need: "Pet services", terms: ["pet", "dog", "grooming"],
    triggers: ["dog", "cat", "pet", "pets", "grooming", "groomer", "dog walker", "pet sitter", "vet", "boarding"] },
  { need: "Childcare & tutoring", terms: ["childcare", "tutoring", "kids"],
    triggers: ["babysitter", "babysitting", "daycare", "nanny", "tutor", "tutoring", "kids", "after school", "homework help"] },
  { need: "Auto services", terms: ["mechanic", "auto", "car"],
    triggers: ["car", "mechanic", "oil change", "tires", "tire", "brakes", "detailing", "auto", "vehicle", "check engine", "car wash"] },
  { need: "Fitness", terms: ["fitness", "personal trainer", "gym"],
    triggers: ["gym", "personal trainer", "trainer", "workout", "yoga", "fitness", "pilates", "lose weight", "boot camp"] }
];

/* Words that carry little meaning on their own. They are ignored unless they're
   part of a trigger phrase above (e.g. "broken phone"). */
window.SEARCH_STOPWORDS = [
  "a", "an", "the", "my", "i", "im", "i'm", "is", "are", "for", "to", "of", "and", "or", "in", "on", "at",
  "need", "needs", "someone", "somebody", "who", "can", "could", "help", "with", "me", "near", "nearby",
  "queensville", "fix", "fixed", "fixing", "get", "find", "looking", "want", "broken", "not", "working",
  "doesnt", "won't", "wont", "isnt", "service", "services", "repair", "repairs", "local", "good", "best",
  "it's", "its", "our", "we", "please", "some", "new", "do", "does", "how", "what", "where", "company"
];
