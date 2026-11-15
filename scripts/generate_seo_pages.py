#!/usr/bin/env python3
"""Generates data/seoPages.json (100 keyword pages), public/sitemap.xml, public/robots.txt.
Run:  SITE_URL=https://www.yourdomain.com python3 scripts/generate_seo_pages.py"""
import json, os, re, hashlib
BASE = os.environ.get('SITE_URL', 'https://palbuildwell.vercel.app').rstrip('/')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
U = lambda i: f'https://images.unsplash.com/photo-{i}?w=900&q=80'
IMG = {'living': '1616486338812-3dadae4b4ace', 'living2': '1524758631624-e2822e304c36', 'decor': '1618221195710-dd6b41faaea6',
 'furn': '1555041469-a586c61ea9bc', 'lounge': '1560185007-cde436f6a4d0', 'bed': '1631679706909-1844bbd07221',
 'house': '1600607687939-ce8a6c25118c', 'house2': '1600210492493-0946911123ea', 'kitchen': '1556909114-f6e7ad7d3136',
 'office': '1497366216548-37526070297c', 'office2': '1454165804606-c3d57bc86b40', 'reno': '1504307651254-35680f356dfd'}
LEAD = {'kitchen': 'kitchen', 'room': 'bed', 'office': 'office', 'renovation': 'reno', 'villa': 'house', 'turnkey': 'house2',
        'wardrobe': 'bed', 'ceiling': 'lounge', 'luxury': 'living', 'style': 'living2', 'decorator': 'decor', 'apartment': 'lounge'}

KW = {'Delhi': """Interior Designer in Delhi|Best Interior Designer in Delhi|Interior Designers in Delhi|Interior Design Company in Delhi|Home Interior Designer in Delhi|Best Home Interior Designer in Delhi|Luxury Interior Designer in Delhi|Affordable Interior Designer in Delhi|Residential Interior Designer in Delhi|Commercial Interior Designer in Delhi|Office Interior Designer in Delhi|Home Interior Design Services in Delhi|Interior Design Services in Delhi|Interior Decorator in Delhi|Modular Kitchen Designer in Delhi|Modular Kitchen in Delhi|Best Modular Kitchen Designer in Delhi|Bedroom Interior Designer in Delhi|Living Room Interior Designer in Delhi|Kitchen Interior Designer in Delhi|2 BHK Interior Designer in Delhi|3 BHK Interior Designer in Delhi|4 BHK Interior Designer in Delhi|Flat Interior Designer in Delhi|Apartment Interior Designer in Delhi|Villa Interior Designer in Delhi|Modern Interior Designer in Delhi|Contemporary Interior Designer in Delhi|Turnkey Interior Designer in Delhi|Home Renovation Company in Delhi|Luxury Home Interior Design in Delhi|Budget Interior Designer in Delhi|Wardrobe Designer in Delhi|False Ceiling Designer in Delhi|Office Interior Design Company in Delhi|Best Interior Design Company in Delhi|Interior Designer Near Me in Delhi|Interior Design Consultant in Delhi|Residential Interior Design Company in Delhi|Interior Designer in South Delhi|Interior Designer in West Delhi|Interior Designer in North Delhi|Interior Designer in East Delhi|Interior Designer in Dwarka|Interior Designer in Rohini|Interior Designer in Vasant Kunj|Interior Designer in Greater Kailash|Interior Designer in Janakpuri|Interior Designer in Lajpat Nagar|Interior Designer in Punjabi Bagh""".split('|')}
KW['Noida'] = [k.replace('Delhi', 'Noida') for k in KW['Delhi'][:39]] + """Interior Designer in Noida Sector 18|Interior Designer in Noida Sector 50|Interior Designer in Noida Sector 62|Interior Designer in Noida Sector 75|Interior Designer in Noida Sector 76|Interior Designer in Noida Sector 78|Interior Designer in Noida Sector 137|Interior Designer in Noida Sector 150|Interior Designer in Greater Noida|Interior Designer in Noida Extension|Interior Designer in Greater Noida West""".split('|')

CITY = {'Delhi': dict(
  ctx="Delhi homes range from independent builder floors and DDA flats to large kothis and bungalows, and many plots are narrow, so every square foot has to be planned carefully. Hot summers, cold winters, monsoon humidity and fine dust all influence which laminates, paints, fabrics and flooring last well.",
  who="builder floors, DDA flats, society apartments, kothis and offices", ext="https://en.wikipedia.org/wiki/Delhi", extl="Delhi", auth=("https://dda.gov.in", "Delhi Development Authority"),
  near="Our studio is at Sector 22, Begum Pur, Delhi, so site visits across the capital are quick and convenient."),
 'Noida': dict(
  ctx="Noida is known for planned sectors, wide roads and modern high-rise societies, so most homes here are ready-to-move apartments with fixed layouts, shared walls and society rules for working hours and material movement. Good interior design has to respect those limits while still making a flat feel personal.",
  who="high-rise apartments, independent houses, villas, IT offices and retail units", ext="https://en.wikipedia.org/wiki/Noida", extl="Noida", auth=("https://www.noidaauthorityonline.in", "Noida Authority"),
  near="We serve Noida and Greater Noida clients with regular site visits from our Delhi studio, and we schedule work around your society's permitted timings.")}
LOC = {'South Delhi': 'a mix of independent floors, premium apartments and large homes', 'West Delhi': 'busy residential colonies of builder floors and cooperative flats', 'North Delhi': 'established colonies with older independent homes that often need renovation', 'East Delhi': 'dense residential neighbourhoods with many multi-storey apartments', 'Dwarka': 'planned sectors with DDA and society flats that suit smart space planning', 'Rohini': 'large planned sectors with DDA flats, independent floors and plots', 'Vasant Kunj': 'premium apartments and independent homes close to major commercial hubs', 'Greater Kailash': 'independent floors and kothis where tailored, high-end finishes are in demand', 'Janakpuri': 'a long-established area of builder floors and cooperative society flats', 'Lajpat Nagar': 'compact floors and flats in a lively residential and commercial neighbourhood', 'Punjabi Bagh': 'spacious independent houses, kothis and bungalows with room for grand layouts',
 'Noida Sector 18': "Noida's busiest commercial and retail district, ideal for shop, showroom and office interiors", 'Noida Sector 50': 'a largely residential sector of independent houses and floors', 'Noida Sector 62': 'an IT and office hub with a steady demand for workspace and nearby apartment interiors', 'Noida Sector 75': 'a sector with modern high-rise residential societies', 'Noida Sector 76': 'a sector of multi-storey housing societies with ready-to-move apartments', 'Noida Sector 78': 'a sector with contemporary apartment societies and growing families', 'Noida Sector 137': 'a Noida Expressway belt with large modern apartment complexes', 'Noida Sector 150': 'a green, low-density township area with spacious modern apartments and villas', 'Greater Noida': 'a fast-growing region with large apartments, independent houses and villas', 'Noida Extension': 'a large high-rise belt of affordable and mid-segment apartments', 'Greater Noida West': 'a large high-rise belt of affordable and mid-segment apartments'}

# category: (intro, detail, [points], (faq q, faq a))
C = {
'home': ("A home should feel like you, and {kw} from Pal Build Well begins with understanding how your family actually lives: who cooks, who works from home, where guests sit, and how much storage you need. We then design every room as part of one connected plan instead of a set of separate decorating jobs.",
 "Our home interior work covers living rooms, bedrooms, kitchens, wardrobes, false ceilings, lighting, wall finishes and furniture. Because design and execution sit under one roof, the drawings you approve are the same ones our carpenters, electricians and painters follow on site.",
 ["Complete home design from layout to finishing", "Storage-led planning for every room", "Lighting plan with warm, layered light", "Durable finishes suited to local weather", "Clear drawings and itemised quotation", "Handover with a final quality check"],
 ("What does a home interior designer do?", "A home interior designer plans the layout, materials, lighting, storage and furniture of your home, prepares drawings and budgets, and supervises execution so the finished house matches the approved design.")),
'luxury': ("Luxury is about proportion, material quality and detail, not simply spending more. Our {kw} service pairs refined layouts with premium surfaces such as veneers, stone, brass accents, fluted panels, designer lighting and bespoke furniture.",
 "Every luxury project begins with a detailed brief and a mood board, followed by 3D visuals so you can approve finishes, colours and lighting before work starts. Master joinery, concealed lighting and carefully chosen hardware give the home a finished, high-end look that lasts.",
 ["Bespoke furniture and joinery", "Premium veneers, stone and metal accents", "Layered architectural lighting", "Photorealistic 3D visuals before work", "Hand-picked decor and styling", "White-glove finishing and handover"],
 ("What makes a luxury interior different?", "Luxury interiors rely on custom design, higher-grade materials, precise detailing and thoughtful lighting, so each element is made for your space rather than picked from a standard catalogue.")),
'budget': ("Good design should not mean a stretched budget. Our {kw} service focuses on spending where it matters most: smart layouts, durable carpentry, practical storage and finishes that look good for years.",
 "We start with a clear budget conversation and a line-by-line quotation, then suggest where to invest and where a cost-effective alternative works just as well. Multi-purpose furniture, standard-size modules and efficient planning cut waste without making the home look cheap.",
 ["Transparent, itemised quotation", "Smart material alternatives", "Multi-purpose furniture and storage", "Phase-wise work to spread costs", "No hidden charges", "Quality checks at every stage"],
 ("How can I keep my interior within budget?", "Fix your budget early, prioritise kitchen, storage and lighting, choose durable standard materials, avoid mid-project design changes and follow a quotation that lists every item clearly.")),
'office': ("A workplace shapes how teams collaborate and how clients see your brand. Our {kw} service plans offices, studios, clinics, showrooms and retail spaces around workflow, comfort, acoustics and identity.",
 "We study headcount, departments, meeting needs and growth plans, then design workstations, cabins, conference rooms, reception and pantry areas with proper lighting, ventilation and cabling. Our turnkey team handles civil, electrical, flooring, partitions and furniture so your downtime stays short.",
 ["Space planning around workflow", "Reception, cabins and meeting rooms", "Acoustic and lighting design", "Brand-led colour and signage", "Electrical, data and HVAC coordination", "Fast, schedule-driven execution"],
 ("How long does an office interior take?", "Small offices often take a few weeks and larger fit-outs a few months, depending on area, design complexity, approvals and material lead times. We share a dated schedule before work begins.")),
'decorator': ("Interior decoration is the finishing layer that makes a space feel lived in: colour, fabric, art, lighting, accessories and furniture arrangement. Our {kw} service works for new homes and for rooms that simply need a refresh.",
 "We can work on top of your existing furniture or source new pieces, curtains, rugs, wall art and decor items to complete the look. If you also want structural changes, we pair decoration with full interior design under the same plan.",
 ["Colour and material palettes", "Curtains, rugs and soft furnishings", "Wall art, mirrors and accessories", "Furniture layout and styling", "Festive and seasonal makeovers", "Budget-friendly room refreshes"],
 ("What is the difference between an interior designer and a decorator?", "A designer plans layouts, services and joinery along with finishes, while a decorator focuses on furnishings, colours and accessories. We offer both, so you can choose a full project or a light refresh.")),
'kitchen': ("The kitchen is the hardest-working room in the house, and a good {kw} service starts with how you cook. We plan the work triangle, counter heights, storage, ventilation and appliances around your routine, whether you cook daily Indian meals or occasional quick dishes.",
 "Our modular kitchens use moisture-resistant boards, quality hinges and channels, easy-clean finishes and smart accessories such as tall units, corner carousels and pull-outs. Layouts include straight, L-shaped, U-shaped, parallel and island designs depending on your space.",
 ["L-shaped, U-shaped, parallel and island layouts", "Moisture-resistant boards and quality hardware", "Tall units, pull-outs and corner solutions", "Chimney, hob and appliance planning", "Easy-clean countertops and backsplashes", "On-site measurement and precise installation"],
 ("Which material is best for a modular kitchen?", "Moisture-resistant plywood or high-density boards with laminate, acrylic or PU finishes work well in Indian kitchens, paired with stainless-steel or quality soft-close hardware for long life.")),
'room': ("Our {kw} service treats the {room} as a space with a clear purpose, then designs everything around it. We balance comfort, storage, lighting and style so the room works as well as it looks.",
 "{roomtxt} We combine custom carpentry, wall treatments, lighting and furnishings into one coordinated scheme, and we show it in 3D before work begins so there are no surprises.",
 ["Layout planned around daily use", "Custom storage and joinery", "Layered lighting for every mood", "Wall panels, paint and texture options", "Furniture and soft-furnishing guidance", "Clean, dust-controlled execution"],
 ("How do I make my {room} look bigger?", "Use light colours, layered lighting, mirrors, compact furniture and wall-mounted storage, and keep the floor as clear as possible so the room feels open and airy.")),
'bhk': ("A {n} BHK home has enough rooms to be flexible and enough complexity to need careful planning. Our {kw} service designs the entire flat as a single, balanced scheme covering the living area, bedrooms, kitchen, bathrooms, balconies and storage.",
 "{bhktxt} We prepare a room-by-room plan, a 3D preview and a full budget so you can see exactly where each rupee goes. Package-style execution keeps carpentry, electrical, painting and finishing coordinated under one project manager.",
 ["Whole-flat design and budgeting", "Room-wise storage and wardrobes", "Modular kitchen and bathroom coordination", "Living and dining space planning", "False ceiling and lighting layouts", "Single-point project management"],
 ("How much time does {n} BHK interior work take?", "A typical {n} BHK interior usually takes a few weeks to a few months from approved design to handover, depending on scope, material lead times and society working hours.")),
'apartment': ("Apartments come with fixed walls, shared services and society rules, so {kw} must be clever about space. We design around structural limits, balconies and natural light to make compact and mid-sized homes feel open and organised.",
 "Wall-mounted units, sliding wardrobes, foldable furniture, light colours and concealed storage help flats feel larger. We also coordinate with society management for permissions, material movement and working hours so the project runs smoothly.",
 ["Space-saving storage solutions", "Light-enhancing colour and material choices", "Balcony and utility area design", "Society permission and timing support", "Multi-functional furniture", "Tidy, low-disruption site work"],
 ("Do I need society permission for interior work?", "Most societies require approval and may limit working hours, noise and material movement, so we check your society's rules and plan the schedule before work starts.")),
'villa': ("Villas and independent houses give you space, but also more rooms, staircases, double-height areas and outdoor spaces to resolve. Our {kw} service brings all of these together under one consistent design language.",
 "We plan each floor, design statement features such as feature walls, staircases and lighting, and coordinate custom furniture, kitchens, wardrobes and outdoor seating. Large homes benefit from a phased plan, which we prepare so work can progress floor by floor.",
 ["Floor-wise design planning", "Staircase and double-height features", "Custom furniture and joinery", "Landscape and terrace coordination", "Whole-house lighting strategy", "Phased, well-managed execution"],
 ("Can you design a villa floor by floor?", "Yes. We split a villa into phases such as ground floor, upper floors and outdoor areas, so you can move in progressively while the rest continues.")),
'style': ("A {style} look is defined by clean lines, honest materials and restraint. Our {kw} service shows how this style can feel warm, practical and welcoming rather than cold.",
 "{styletxt} We then add texture through wood, fabric, stone and lighting so the home feels personal. Every scheme is tested in 3D before execution, so colours, finishes and furniture are approved in advance.",
 ["Clean lines and uncluttered layouts", "Neutral palettes with accent colours", "Natural textures and honest materials", "Statement lighting and art", "Hidden, integrated storage", "Furniture that fits the scale of the room"],
 ("Is {style} style practical for Indian homes?", "Yes. With closed storage, durable finishes and the right lighting, a {style} home stays tidy, easy to clean and comfortable for everyday family life.")),
'turnkey': ("A turnkey project means one team is responsible for everything from design to handover. Our {kw} service covers planning, civil work, electrical, plumbing, carpentry, painting, flooring, lighting and furnishing.",
 "With a single point of accountability, you avoid coordinating multiple vendors, conflicting schedules and unclear responsibility. We share a fixed scope, a dated timeline and a transparent payment schedule, and you receive the finished, ready-to-live-in space.",
 ["Design, material and execution under one roof", "One project manager for the whole job", "Fixed scope and payment milestones", "Quality inspections at every stage", "Coordinated civil, electrical and carpentry", "Move-in ready handover"],
 ("What does a turnkey interior package include?", "It usually includes design, drawings, civil changes, electrical and plumbing, carpentry, painting, flooring, lighting and finishing, with a single team responsible until final handover.")),
'renovation': ("Renovation lets you upgrade a home or office without starting over. Our {kw} service covers layout changes, kitchen and bathroom upgrades, flooring, repainting, rewiring, waterproofing and new storage.",
 "We inspect the property first, point out structural, dampness or electrical issues, and plan the work in a sensible sequence so that dust, noise and delays stay under control. Where possible we retain good existing elements to save cost.",
 ["Detailed site inspection", "Layout changes and wall modifications", "Kitchen and bathroom upgrades", "Rewiring, plumbing and waterproofing", "New flooring, paint and ceilings", "Sequenced work to limit disruption"],
 ("Can I stay at home during renovation?", "Small, room-by-room renovations can often be done while you stay, but larger projects with dust, demolition and plumbing work are easier and faster when the home is empty.")),
'wardrobe': ("Wardrobes decide whether a bedroom feels calm or crowded. Our {kw} service designs hinged, sliding and walk-in wardrobes around your clothes, accessories, luggage and daily routine.",
 "We plan hanging heights, shelves, drawers, shoe racks, jewellery trays and loft storage, and choose finishes such as laminate, acrylic, veneer or glass to match the room. Soft-close hardware and internal lighting add everyday convenience.",
 ["Sliding, hinged and walk-in designs", "Custom shelves, drawers and lofts", "Soft-close hardware", "Internal LED lighting", "Laminate, acrylic, veneer and glass finishes", "Accurate on-site measurement and fitting"],
 ("Sliding or hinged wardrobe, which is better?", "Sliding doors save floor space in smaller rooms, while hinged doors give full access and suit larger rooms. We recommend based on your room width and usage.")),
'ceiling': ("A false ceiling does much more than hide wiring. Our {kw} service uses ceilings to define zones, add depth, hide ducting and create layered lighting.",
 "We design gypsum, POP and grid ceilings with cove lights, spotlights, profile lights and chandelier points, planned with your electrical layout. A well-designed ceiling can make a room feel taller, more elegant and easier to light.",
 ["Gypsum, POP and grid ceilings", "Cove, profile and spot lighting", "Concealed AC and wiring routes", "Designs to suit ceiling height", "Clean finishing and smooth paint", "Coordinated with the lighting plan"],
 ("Is a false ceiling good for low-height rooms?", "Yes, if designed with slim profiles and peripheral cove lighting. We measure first and recommend a design that keeps enough clear height.")),
'nearme': ("When you search for {kw}, you want a reliable studio that can visit quickly, understand your locality and stay accessible after handover. Pal Build Well is a Delhi-based design-and-build studio that serves homes and workplaces across Delhi NCR.",
 "A nearby team means faster site measurements, easier material checks and quicker support if anything needs attention. We start with a free consultation by phone, WhatsApp or in person and follow up with a clear proposal.",
 ["Quick site visits and measurements", "Free initial consultation", "Local knowledge of society and building rules", "Easy meetings at site or studio", "Responsive after-sales support", "Transparent proposals"],
 ("How do I choose an interior designer near me?", "Check their portfolio, ask for a written scope and quotation, visit a completed project if possible, and make sure they handle both design and execution.")),
'consultant': ("Sometimes you need expert guidance rather than a full project. Our {kw} service helps you decide on layouts, budgets, materials and contractors before you spend money.",
 "A consultation can include site review, layout suggestions, material and colour advice, a rough budget and a step-by-step plan. You can then use the advice yourself or continue with us for detailed design and execution.",
 ["Site review and layout advice", "Material and colour recommendations", "Realistic budget estimate", "Contractor and vendor guidance", "Style and decor direction", "Clear next-step plan"],
 ("When should I hire an interior design consultant?", "Ideally before you finalise the layout or buy materials, so that you avoid expensive mistakes and start the project with a clear plan and budget.")),
'area': ("Every locality has its own character, and {kw} works best when the designer knows it. {place} is {loc}. Our team plans each project around the building type, society rules and the way families or teams in this area live and work.",
 "From first measurement to final handover, we handle layout planning, modular kitchens, wardrobes, false ceilings, lighting, furniture and finishing for homes and offices in {place}. Local site visits keep the project responsive and well supervised.",
 ["Local site visits and measurements", "Design suited to {place} homes and offices", "Society and building rules handled", "Home, office and retail interiors", "Fixed-scope, transparent quotations", "Dedicated project manager"],
 ("Do you take interior projects in {place}?", "Yes. We design and execute residential and commercial interiors in {place}, and we can arrange a free site visit and consultation.")),
}
ROOMTXT = {'Bedroom': "A bedroom should relax you, so we plan the bed position, wardrobe, study corner, bedside storage, soft lighting and headboard wall to keep the room restful.",
           'Living Room': "The living room is where you welcome guests, so we plan seating, media wall, lighting, false ceiling and decor to create a warm, impressive first impression that still works for everyday family time."}
STYLE = {'Modern': "Modern interiors use simple forms, neutral colours, hidden storage and smart lighting.", 'Contemporary': "Contemporary interiors follow current trends with soft curves, mixed textures, layered lighting and flexible furniture."}
BHK = {'2': "Two bedrooms are perfect for small families, so smart storage, a compact kitchen and a multi-use living area are priorities.", '3': "Three bedrooms usually suit a growing family, so we plan a master suite, kids' room, guest or study room and strong shared spaces.", '4': "Four bedrooms call for a more spacious design, with distinct zones for family, guests, work and entertaining."}

def pick(seed, *o): return o[int(hashlib.md5(seed.encode()).hexdigest(), 16) % len(o)]
def slug(t): return re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-')

def categorize(k, city):
    l = k.lower()
    for loc in LOC:
        if l.endswith('in ' + loc.lower()) and loc.lower() != city.lower(): return 'area', loc
    for key, test in [('nearme', 'near me'), ('consultant', 'consultant'), ('decorator', 'decorator'), ('renovation', 'renovation'),
        ('turnkey', 'turnkey'), ('wardrobe', 'wardrobe'), ('ceiling', 'ceiling'), ('kitchen', 'kitchen'), ('bhk', 'bhk'),
        ('villa', 'villa'), ('apartment', 'apartment'), ('apartment', 'flat'), ('room', 'bedroom'), ('room', 'living room'),
        ('office', 'office'), ('office', 'commercial'), ('luxury', 'luxury'), ('budget', 'affordable'), ('budget', 'budget'),
        ('style', 'modern'), ('style', 'contemporary')]:
        if test in l: return key, None
    return 'home', None

def build(city, k, idx, allpages):
    cat, loc = categorize(k, city)
    place = loc or city; cc = CITY[city]; kwl = k.lower()
    intro, detail, pts, (fq, fa) = C[cat]
    m = re.search(r'(\d) BHK', k)
    f = dict(kw=k, kwl=kwl, city=city, place=place, loc=LOC.get(loc, ''), n=m.group(1) if m else '',
             room='bedroom' if 'Bedroom' in k else 'living room', style='modern' if 'Modern' in k else 'contemporary')
    f['roomtxt'] = ROOMTXT['Bedroom' if 'Bedroom' in k else 'Living Room']; f['bhktxt'] = BHK.get(f['n'], '')
    f['styletxt'] = STYLE['Modern' if 'Modern' in k else 'Contemporary']
    F = lambda s: s.format(**f)
    s = slug(k); P = lambda *o: pick(s, *o)
    blocks = []
    blocks.append(dict(h=f"{k} – Pal Build Well", p=[
        P(f"Searching for {kwl}? Pal Build Well is a design-and-build studio that plans, designs and delivers interiors for homes, offices and retail spaces across {city} and Delhi NCR. Our {kwl} service combines creative design, honest budgeting and careful site execution, so you get a space that looks beautiful and works every day.",
          f"If you want {kwl} you can trust, Pal Build Well offers a complete service: consultation, space planning, 3D visuals, material selection and execution under one roof. We serve {place} and nearby areas with clear communication, fixed timelines and quality-checked work.",
          f"Choosing {kwl} is a big decision, because interiors affect how you live and work for years. Pal Build Well helps you make it with confidence, through detailed planning, transparent quotations and a team that stays with you from the first meeting to the final handover in {place}."),
        F(intro)]))
    blocks.append(dict(h=f"Why Choose Us for {k}", p=[
        f"Our approach to {kwl} is simple: understand first, design second, build third. We listen to your needs, measure the site, study your budget and only then prepare layouts and visuals. This prevents costly changes later and keeps every decision tied to how you actually use the space.",
        F(detail)], ul=[F(x) for x in pts]))
    blocks.append(dict(h=f"{k}: Local Insight for {place}", p=[
        f"{cc['ctx']} A good {kwl} understands these realities before the first drawing is made.",
        P(f"We regularly work with {cc['who']}, and that experience shapes our advice on layouts, finishes and schedules. {cc['near']}",
          f"Our team has worked across {cc['who']}, so we know what practical challenges to expect and how to solve them early. {cc['near']}"),
        (f"In {place}, which is {LOC[loc]}, we adapt our designs to the typical room sizes, building rules and lifestyle needs of the area." if loc else
         f"Whether your property is in {city}'s central, residential or newly developed areas, we adapt the design to its size, light and building rules.")]))
    blocks.append(dict(h=f"Our Process for {k}", p=[
        f"Every {kwl} project follows a structured process, so you always know what happens next and what it costs."],
        steps=[("Free Consultation", f"We discuss your needs, style, timeline and budget, and visit the property in {place} if required."),
               ("Space Planning", "We prepare measured layouts that improve flow, storage and natural light."),
               ("3D Design & Materials", "You approve 3D visuals, colour palettes, materials and lighting before work starts."),
               ("Execution & Supervision", "Our team and trusted vendors carry out carpentry, electrical, painting and finishing under supervision."),
               ("Handover & Support", "We complete a final quality check, hand over the space and remain available for after-care.")]))
    blocks.append(dict(h=f"Materials, Budget and Timeline for {k}", p=[
        f"The cost of {kwl} depends on the area, scope, material grade, number of custom items and the level of finishing you choose. After the site visit we give an itemised quotation, so you can see what each part costs and adjust it before you commit.",
        f"We use dependable plywood and boards, quality laminates and veneers, branded hardware, durable paint and well-tested fittings, and we explain the options so you can choose between value, mid-range and premium. Timelines are shared in writing before execution and tracked at every milestone.",
        "We believe in honest communication: if a change affects cost or time, you hear it from us first, with options."]))
    blocks.append(dict(h=f"Design Styles We Offer with {k}", p=[
        f"Your {kwl} can follow any style that suits your taste. We regularly design modern, contemporary, minimal, classic, Indian traditional, Scandinavian and luxury schemes, and we can blend styles when you want something more personal.",
        P("Colour, texture and lighting finish the story: warm woods, soft neutrals, brass accents, fluted panels, stone surfaces, smart lighting and carefully chosen furniture all work together so the home feels coherent instead of crowded.",
          "Colour, texture and lighting complete the design. We combine warm woods, calming neutrals, metal accents, textured panels and layered light, so each room has its own mood while still feeling part of one home.")]))
    blocks.append(dict(h=f"Spaces and Services Covered Under {k}", p=[
        f"Our {kwl} service is not limited to one room. We design living and dining areas, bedrooms, kids' rooms, study and home-office corners, modular kitchens, wardrobes, bathrooms, balconies, foyers, pooja rooms and false ceilings, and we can also furnish and style the finished space.",
        P(f"For clients in {place}, we also offer 3D visualisation, furniture selection, project management and renovation support, so one team can handle every stage. You can start with one room and extend the work to the rest of the property later, using the same design language.",
          f"Clients in {place} often begin with a kitchen or bedroom and then extend the project to the whole property. Because we keep drawings and material records, later phases match the first one perfectly in colour, finish and style."),
        "Each element is planned along with the lighting, electrical points, ventilation and storage, which makes the final result feel complete rather than patched together."]))
    blocks.append(dict(h=f"Quality, Warranty and After-Care for {k}", p=[
        f"A beautiful finish matters only if it lasts. For every {kwl} project we inspect carpentry, paint, tiling, electrical and fittings at each milestone, and we walk you through the completed work before handover so you can note any final touch-ups.",
        "After handover we remain available for guidance on care and maintenance, and we explain the warranty terms of the hardware, appliances and materials used in your project, so you know exactly how to look after your new space.",
        f"Many clients return to us for a second room, a new office or a friend's home, and that trust is what we work for with every {kwl} project we take on."]))
    blocks.append(dict(h=f"Frequently Asked Questions – {k}", faq=True))
    blocks.append(dict(h=f"Get Started with {k} Today", p=[
        f"If you are ready to begin, Pal Build Well can help you plan and execute {kwl} with clarity and care. Call us on +91 9870373664, message us on WhatsApp or book a free consultation, and we will arrange a visit, discuss your ideas and prepare a clear proposal for your space in {place}."]))
    faqs = [(F(fq), F(fa)),
        (f"How much does {kwl} cost?", f"The cost depends on area, scope, materials and finish level. We provide a detailed, itemised quotation after a free consultation and site visit, so you know the full cost before work begins."),
        (f"Why choose Pal Build Well for {kwl}?", f"We offer design and execution under one roof, transparent pricing, 3D visuals, quality materials and dedicated project supervision, with a Delhi studio at Sector 22, Begum Pur."),
        (f"Do you offer free consultation for {kwl}?", "Yes. You can book a free consultation by phone, WhatsApp or through our website, and we will schedule a time that suits you."),
        (f"Which areas do you cover besides {place}?", "We serve all of Delhi, Noida, Greater Noida, Gurugram, Ghaziabad and the wider Delhi NCR region."),
        ]
    # images
    keys = list(IMG); start = keys.index(LEAD.get(cat, keys[idx % len(keys)]))
    order = [keys[(start + j * 3 + idx % 3) % len(keys)] for j in range(5)]
    imgs = [dict(src=U(IMG[o]), alt=a) for o, a in zip(dict.fromkeys(order), [
        f"{k} – living space designed by Pal Build Well", f"{kwl} – modern interior design project in {place}",
        f"Best {kwl} – custom furniture and lighting", f"{k} – premium finishes and decor", f"Affordable {kwl} – completed project by Pal Build Well"])]
    while len(imgs) < 5: imgs.append(dict(src=U(IMG[keys[(idx + len(imgs)) % len(keys)]]), alt=f"{k} – project by Pal Build Well {len(imgs)+1}"))
    desc = f"{k} by Pal Build Well: complete design & execution, 3D visuals, transparent pricing and quality finishes in {place}. Free consultation – call +91 9870373664."
    return dict(slug=s, kw=k, city=city, place=place, cat=cat, title=f"{k} | Pal Build Well", description=desc[:158],
                blocks=blocks, faq=faqs, images=imgs, ext=dict(url=cc['ext'], label=f"About {cc['extl']} (Wikipedia)"), auth=dict(url=cc['auth'][0], label=cc['auth'][1]))

pages = []
for city in KW:
    for i, k in enumerate(KW[city]): pages.append(build(city, k, i, None))
by = {}
for p in pages: by.setdefault((p['city'], p['cat']), []).append(p['slug'])
for i, p in enumerate(pages):
    same = [x['slug'] for x in pages if x['city'] == p['city'] and x['cat'] == p['cat'] and x['slug'] != p['slug']]
    cityp = [x['slug'] for x in pages if x['city'] == p['city'] and x['slug'] != p['slug']]
    rel = (same + cityp[(i * 5) % len(cityp):] + cityp)[:6]
    twin = next((x['slug'] for x in pages if x['city'] != p['city'] and x['kw'].replace(x['city'], p['city']) == p['kw']), None)
    p['related'] = list(dict.fromkeys(rel))[:6]; p['twin'] = twin
def wc(p):
    t = ' '.join(' '.join(b.get('p', []) + b.get('ul', []) + [h + ' ' + d for h, d in b.get('steps', [])]) for b in p['blocks'])
    return len((t + ' ' + ' '.join(q + ' ' + a for q, a in p['faq'])).split())
for p in pages: p['words'] = wc(p)
json.dump(pages, open(f'{ROOT}/data/seoPages.json', 'w'), ensure_ascii=False, indent=1)

# sitemap + robots
svc = list(json.load(open(f'{ROOT}/data/serviceDetails.json')))
urls = [('/', 1.0), ('/about', .8), ('/services', .9), ('/portfolio', .7), ('/contact', .8), ('/service-areas', .9), ('/delhi', .9), ('/noida', .9)]
urls += [(f'/services/{x}', .8) for x in svc] + [(f"/{p['slug']}", .8) for p in pages]
os.makedirs(f'{ROOT}/public', exist_ok=True)
x = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
x += ''.join(f'  <url><loc>{BASE}{u}</loc><changefreq>monthly</changefreq><priority>{pr}</priority></url>\n' for u, pr in urls) + '</urlset>\n'
open(f'{ROOT}/public/sitemap.xml', 'w').write(x)
open(f'{ROOT}/public/robots.txt', 'w').write(f'User-agent: *\nAllow: /\n\nSitemap: {BASE}/sitemap.xml\n')
ws = [p['words'] for p in pages]
print(len(pages), 'pages | words min/avg/max', min(ws), sum(ws)//len(ws), max(ws), '| sitemap urls', len(urls))
