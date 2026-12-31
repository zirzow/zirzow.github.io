(()=>{
'use strict';
const bank=[[["Takeoff weight","Part 107 covers aircraft weighing less than 55 lb at takeoff, including everything attached or carried. A camera and battery count.","A drone weighs 53 lb with its battery. A 2 lb camera brings it to what status?","Outside the small UAS weight definition","Eligible at exactly 55 lb","Eligible if the camera detaches","Which weight matters when adding a multispectral sensor?","Total weight at takeoff","Empty airframe weight","Weight after landing"],["Pilot eligibility","For the initial UAG route, an applicant must be at least 16 to qualify for the certificate, meet English and fitness requirements, pass the test and apply to the FAA.","What is the minimum age for the remote pilot certificate?","16","14","18","After passing UAG, what step still remains?","Apply for the certificate through IACRA","Use the score report as a permanent certificate","Register only the controller"],["Knowledge recency","The remote pilot certificate itself does not expire. Maintain recency with qualifying training or testing within the preceding 24 calendar months.","How often is recurrent training normally needed to maintain knowledge currency?","Every 24 calendar months","Every 12 weeks","Every 36 months","A pilot’s knowledge recency has lapsed. What restores it for an existing certificate holder?","Complete qualifying recurrent training","Renew the airframe registration alone","Log three flights"],["Registration","Register each Part 107 drone separately, including aircraft under 250 g. Display its assigned registration marking on the exterior and keep proof available.","A 240 g aircraft will map a marsh under Part 107. What applies?","Register it individually","No registration under 250 g","Use another pilot’s number","How should two Part 107 aircraft be marked?","Each with its own registration number","Both with a shared recreational number","Only the controller needs a marking"],["Remote ID","A standard Remote ID drone broadcasts aircraft and control station information. A broadcast module reports the takeoff location instead of the moving control station. Module users must maintain visual contact.","Which location distinguishes a broadcast module from standard Remote ID?","Takeoff location","Nearest tower","Landing prediction","Which aircraft normally transmits the control station location?","Standard Remote ID aircraft","Aircraft using only an add-on module","Unmodified aircraft without Remote ID"],["FRIA boundaries","For ordinary nonbroadcast operation in an FAA-recognized identification area, both pilot and aircraft must remain inside the area and the drone must stay in visual line of sight. Other rules still apply.","A pilot stands outside a FRIA and flies a nonbroadcast drone inside. Does this meet the FRIA condition?","No, both must be inside","Yes, only the aircraft matters","Yes, below 100 ft","Does operating in a FRIA remove a controlled-airspace authorization requirement?","No","Yes, for any drone","Yes, at night"],["Night operations","Night operations normally require qualifying updated knowledge testing or training and flashing anti-collision lighting visible for at least 3 statute miles. Civil twilight also requires lighting. A safety-based intensity reduction is permitted when necessary.","What lighting is normally required for a night flight?","Anti-collision lighting visible for at least 3 SM","A steady camera light","One-mile navigation lights alone","A pilot has current night training but no functioning anti-collision light. What should happen at night?","Postpone until equipped","Proceed in Class G","Proceed below tree level"],["Category 1","For Category 1 operations over people, the aircraft must weigh no more than 0.55 lb throughout flight, including attachments, and have no exposed rotating parts that could lacerate human skin.","A 0.50 lb drone has exposed blades capable of cutting skin. Is it Category 1 eligible?","No, the rotor hazard disqualifies it","Yes, weight alone decides","Yes, with a spotter","Adding guards takes a drone to 0.57 lb. Can it still qualify for Category 1?","No, it exceeds the weight limit","Yes, because it has guards","Yes, for short crossings"],["People and assemblies","Categories 2 and 3 require eligible aircraft meeting FAA requirements, including labeling and an accepted declaration. Category 3 prohibits flight over open-air assemblies. Category 4 relies on airworthiness certification and operating limitations.","Which category specifically prohibits flight over open-air assemblies?","Category 3","Category 1 in every case","Category 2 in every case","What distinguishes a Category 4 aircraft?","An airworthiness certificate and operating limitations","A 0.55 lb limit alone","Any recreational registration"],["Moving vehicles","For Categories 1–3 over people in moving vehicles, avoid sustained flight over the vehicles unless operating within or over a closed or restricted site with occupants on notice. Other category conditions still apply.","May an eligible Category 2 drone continuously follow directly over occupied cars on an open highway?","No, sustained overflight is the problem","Yes, at matching speed","Yes, with a zoom lens","At a closed site, what is needed for sustained Category 1 flight over occupied moving vehicles besides aircraft eligibility?","Notify the occupants that a drone may fly over them","Paint the drone orange","Use a fixed altitude of 50 ft"],["Reporting deadlines","Under §107.9, report a qualifying event to the FAA within 10 calendar days. Serious injury or any loss of consciousness qualifies. Separate NTSB obligations can apply sooner.","A bystander briefly loses consciousness in a drone accident. What is the FAA deadline?","Within 10 calendar days","After the next annual review","Only if hospitalized overnight","An accident causes serious injury but no property damage. Is an FAA report required?","Yes, injury is an independent trigger","No, both triggers are required","Only if the aircraft is destroyed"],["Property damage","For the Part 107 property trigger, exclude the small drone itself. Compare repair cost with fair market value for total loss. The lower amount must exceed $500. Assume no injuries.","Repair costs $650 and the damaged fence is worth $900. Does the property trigger apply?","Yes, both exceed $500","No, repair is below $1,000","Only if the drone also breaks","A sign worth $400 would cost $700 to repair. What about the FAA property threshold alone?","Not met because its value is $400","Met because repair exceeds $500","Met if the drone cost $200"]],[["Controlled airspace","Under §107.41 obtain prior ATC authorization for flight in B, C or D airspace or within the lateral boundaries of Class E surface airspace designated for an airport. Identify the actual airspace at flight altitude.","A flight lies inside Class D while active. What is required?","Prior ATC authorization","Only a call to the airport manager","Nothing below 100 ft","A project is inside the surface core of Class C. What is needed before launch?","ATC authorization","A general weather briefing alone","A call on the traffic frequency"],["Class G","Class G is uncontrolled airspace. Section 107.41 does not require authorization solely for Class G, but restrictions, airport traffic, property rules and operating limits still matter.","Class G is confirmed at flight height. What follows from that alone?","No §107.41 authorization solely for Class G","All restrictions disappear","Flight above clouds is allowed","A temporary flight restriction covers a Class G field. What controls?","The published restriction still applies","Class G automatically overrides it","Only the property owner decides"],["Class B","Solid blue boundaries identify Class B. Shelves can have different floors, and altitude labels normally use hundreds of feet MSL.","Which outline identifies Class B?","Solid blue","Dashed magenta","Dashed blue","A Class B shelf has a 30 floor. What altitude is that?","3,000 ft MSL","300 ft AGL","30 ft MSL"],["Class C","Solid magenta boundaries mark Class C. Read the altitude fraction as ceiling above floor. SFC means the floor follows the surface.","@0 In Figure 20, what does the solid magenta Norfolk boundary indicate?","Class C","Class B","A military training route","@0 Read 40 over SFC near Norfolk International. Where does the depicted core begin?","At the surface","400 ft AGL","4,000 ft MSL"],["Shelf limits","A 40 over 12 shelf spans 1,200 to 4,000 ft MSL. Determine your own MSL altitude by adding height above terrain to local terrain elevation. Check underlying airspace independently.","@1 Figure 20 shows 40 over 12 north of Norfolk. What is the floor?","1,200 ft MSL","4,000 ft MSL","120 ft AGL","@1 Under the 40 over 12 shelf, terrain is 100 ft MSL. Is 300 ft AGL inside that shelf vertically?","No, the aircraft is at 400 ft MSL","Yes, it is above 120 ft","Yes, every shelf begins at ground level"],["Class D","A blue dashed boundary typically encloses Class D. A blue dashed box gives its ceiling in hundreds of feet MSL. Check effective hours and what replaces it after closure.","@4 What does the dashed blue boundary at Greenville represent while active?","Class D","Class B","Class E beginning at 700 ft","@4 What ceiling does the boxed 30 indicate near Greenville?","3,000 ft MSL","300 ft AGL","30,000 ft MSL"],["Class E","Dashed magenta marks Class E starting at the surface. A shaded magenta transition indicates a 700 ft AGL Class E floor on the faded side. Confirm whether surface airspace is designated for an airport.","Which marking indicates Class E at the surface?","Dashed magenta","Solid blue","Solid magenta","Class E starts at 700 ft AGL and Class G lies below. Which class contains a drone at 200 ft AGL?","Class G","Class E","Class D"],["Obstacle heights","For a charted obstacle, the upper number is the top elevation MSL. The parenthetical number gives height AGL. Their difference estimates ground elevation at the base.","@5 On Figure 24, a tower reads 981 (500). What is its height above ground?","500 ft","981 ft","481 ft","@5 For the 981 (500) obstacle, what is the approximate base elevation?","481 ft MSL","500 ft MSL","1,481 ft MSL"],["Airport data","Airport data can include field elevation MSL, runway information and weather frequencies. Read the label next to its symbol and confirm details in current publications.","@6 Which frequency is labeled AWOS-3 at Sulphur Springs on Figure 24?","118.35","123.075","109.0","@6 In the Sulphur Springs data block, what is the field elevation?","489 ft MSL","50 ft MSL","1,183 ft MSL"],["Special use airspace","Prohibited areas exclude unauthorized flights. Restricted areas can contain hazards and require permission when active. A warning area alerts pilots to hazardous activity offshore.","@3 On Figure 20, what does W-50B designate?","Warning area","Weather reporting zone","Class B corridor","Inside an active restricted area, what must the pilot obtain before entering?","Permission from the appropriate using or controlling agency","A landowner signature alone","An airport parking permit"],["LAANC and facility maps","LAANC processes eligible airspace authorization requests. A UAS Facility Map cell indicates a planning altitude for authorization processing. The map itself gives no permission.","A facility grid says 100. What does the number provide?","Planning information for an authorization request","Automatic authorization to 100 ft","Minimum height over terrain","A LAANC approval allows 75 ft at the site. Is 150 ft permitted solely because Part 107 usually allows 400?","No, comply with the approval","Yes, in daylight","Yes, for a short climb"],["Temporary restrictions","Check current NOTAMs and TFRs for time, airspace and exceptions. A printed chart cannot show every temporary restriction. Wildfire aircraft may work low even without a TFR.","A flight is planned near a stadium. What source can show temporary restrictions?","Current NOTAMs and TFR information","An old sectional alone","An annual climate chart","A wildfire response begins nearby. What is the sound choice?","Stay clear of response operations and check restrictions","Fly closer until a TFR appears","Assume a short launch is exempt"]],[["Observation or forecast","A METAR is an airport observation. A SPECI is a special observation. A TAF forecasts conditions near an airport. Compare issue times with the planned flight and check actual site conditions.","Which product forecasts airport weather?","TAF","METAR","SPECI","Which code marks a special observation between routine reports?","SPECI","TAF","TEMPO"],["Zulu time","In 151753Z the first two digits are the day of the month. The final four are hour and minute in UTC. Forecast validity uses separate start and end groups.","Decode 081353Z.","Day 8 at 13:53 UTC","August 13 at 05:03 local","Day 13 at 08:53 UTC","A TAF validity group is 1518/1618. When does it end?","Day 16 at 18:00 UTC","Day 15 at 16:18 UTC","Day 18 at 16:00 local"],["Wind groups","METAR winds are from a direction referenced to true north. Speed and gusts are in knots. VRB means variable direction. Wind sensed near the surface can differ from wind aloft.","What does 24012G20KT report?","From 240° at 12 kt gusting to 20","Toward 240° at 20 kt","From 120° gusting to 24","Decode VRB04KT.","Variable direction at 4 kt","Visibility 4 miles","Wind from 040° at variable speed"],["Ceiling","Find the lowest broken or overcast layer or vertical visibility into an obscuration. Layer heights in a METAR are hundreds of feet above the reporting surface. Few and scattered layers still matter for cloud clearance.","What is the ceiling for SCT008 BKN022 OVC040?","2,200 ft AGL","800 ft AGL","4,000 ft MSL","What does FEW006 SCT015 report about a ceiling?","No ceiling reported by these layers","600 ft ceiling","1,500 ft ceiling"],["Dew point","Temperature and dew point appear in degrees Celsius. A narrow spread means air is near saturation. Additional cooling can promote fog. M indicates a negative value.","Which pair is closest to saturation?","23/22","29/19","32/17","What does M02/M04 mean?","Temperature −2°C and dew point −4°C","Temperature 2°C and dew point 4°C","Wind chill −6°C"],["TAF changes","FM starts a new prevailing forecast at a specific UTC time. TEMPO identifies temporary fluctuations during a window. P6SM means more than six statute miles.","When does FM162130 begin?","Day 16 at 21:30 UTC","Day 21 at 16:30 local","At 16:21 for 30 minutes","How should TEMPO 1619/1622 2SM TSRA affect planning?","Expect possible temporary thunderstorms and 2 SM visibility during that period","Expect continuous clear skies","Treat it as a past observation"],["Thunderstorms","Convective storms can produce gust fronts, lightning, heavy rain and strong vertical currents outside the rain shaft. Avoid the storm and allow for rapidly changing winds.","A gust front reaches a site before the rain. What is the main concern?","Abrupt wind shifts and turbulence","Guaranteed smooth air","A fixed increase in endurance","Which report signals thunderstorms with rain?","TSRA","BR","SKC"],["Stability","Stable air resists vertical motion and can trap haze. A temperature inversion occurs when temperature increases with height. Unstable air favors vertical mixing and convective turbulence.","Which observation indicates an inversion?","Warmer air over colder surface air","Temperature decreasing normally with height","A steady barometer alone","Strong surface heating produces rising thermals. What may a small aircraft encounter?","Bumpy convective air","A guaranteed smooth layer","Constant winds at all heights"],["Coastal weather","During typical daytime heating, land warms faster than water. Cooler marine air can move inland as a sea breeze. Converging flows can support rising air and storms. Check winds along the return route.","Under a typical afternoon sea breeze, surface flow is generally in which direction?","From water toward land","From land toward water","Vertically downward only","An inland sea-breeze front meets another boundary. What merits attention?","Convergence and possible storm development","Guaranteed clearing","No change until sunset"]],[["Density altitude","High temperature, high elevation and greater humidity can reduce air density. A high density altitude means less dense air, often reducing available lift and climb performance.","Which site usually gives the highest density altitude?","Hot high plateau","Cold low coastline","Cool valley below sea level","Compared with a cool morning, afternoon heat at the same pressure generally does what?","Reduces density and performance margin","Increases air density","Eliminates payload limits"],["Weight and endurance","More weight requires more lift in steady level flight. For multirotors, added payload generally raises hover power demand. Recalculate flight time and retain a reserve.","A heavier mapping camera is installed. What should the crew reconsider?","Endurance and reserve","Only image color","Only registration markings","Which force must increase to maintain a heavier aircraft in level unaccelerated flight?","Lift or vertical thrust","Gravity per unit mass","Tailwind"],["Balance","The center of gravity is the balance point. A payload far from that point creates a larger turning moment. Follow manufacturer limits and secure the load against movement.","A battery shifts aft in flight. What can change?","Center of gravity and controllability","Chart elevation","Magnetic variation","Two equal sensors are mounted at different distances from the balance point. Which creates more moment?","The farther sensor","The nearer sensor","Both are always equal"],["Load factor","In a coordinated level fixed-wing turn, bank redirects lift. Maintaining altitude requires more total lift. Load factor equals one divided by the cosine of bank angle. At 60° it is 2.","What load factor applies in a coordinated level 60° bank?","2 G","1 G","0.5 G","A 12 lb aircraft makes a coordinated level 60° bank. How much total lift is required?","24 lb","12 lb","6 lb"],["Stalls","An aerodynamic wing stall occurs when the wing exceeds its critical angle of attack. Higher load factor raises stall speed for a given configuration. A wing can stall at many attitudes.","What directly causes a wing stall?","Exceeding critical angle of attack","Low battery voltage alone","Straight flight alone","In a steeper coordinated level turn, what happens to stall speed?","It increases","It decreases","It remains fixed at all loads"],["Wind and range","For wind directly along the route, subtract a headwind from airspeed and add a tailwind. Estimate return time separately. Reserve energy for gusts, diversion and landing.","Airspeed is 18 kt into a 6 kt headwind. What is groundspeed?","12 kt","24 kt","3 kt","A 20 kt aircraft returns against 10 kt of wind for 2 nautical miles. How long is the leg at constant speed?","12 minutes","6 minutes","4 minutes"]],[["Remote PIC","The designated remote pilot in command has final authority and responsibility for safe operation. A client or observer cannot overrule a safety decision.","A client insists on launching in unsafe conditions. Who makes the final flight decision?","Remote PIC","Client","Camera operator","An automated mission is running. Who remains responsible for safe operation?","Remote PIC","Software vendor","Landowner"],["Supervised controls","A person without a remote pilot certificate may manipulate the controls under direct supervision of a qualified remote PIC who can immediately take direct control.","What makes supervised student flying permissible under this provision?","The remote PIC can immediately take direct control","The instructor is reachable by phone","The student signed a waiver","A trainee flies while the remote PIC watches a delayed livestream from home. What is missing?","Direct supervision with immediate intervention","A longer recording","An extra camera"],["Visual line of sight","The required visual capability must be maintained throughout flight using unaided vision except corrective lenses. A camera feed or binoculars cannot replace it. The pilot or observer must actively exercise the required visual functions.","What may be used for required visual line of sight?","Corrective glasses","Only the onboard camera","Binoculars as the sole means","A stand of trees will obscure the aircraft from the crew. What should change?","Reroute to maintain visual contact","Increase video brightness","Continue on GPS alone"],["Visual observers","Brief who scans where, agree on unambiguous calls and maintain effective communication. The observer assists with traffic and hazards. The remote PIC retains command.","What is essential when using a visual observer?","Effective crew communication","An observer with sole command","A second aircraft","The observer’s radio fails and there is no other communication. What is appropriate?","Safely discontinue the affected operation until coordination is restored","Continue without coordination","Ask the observer to text after landing"],["Right of way","Yield to all other aircraft, airborne vehicles and launch or reentry vehicles. Stay well clear. Never presume a helicopter sees a small drone.","A low helicopter approaches your survey line. Who yields?","The drone","The helicopter","Whoever arrived later","May a drone pass ahead of an aircraft when separation is uncertain?","No, stay well clear","Yes, if the drone is smaller","Yes, below 400 ft"],["Altitude","Normally stay at or below 400 ft AGL. Within a 400 ft radius of a structure, the limit can extend to 400 ft above its immediate top. Airspace approvals and other constraints still apply.","A tower stands 180 ft above flat ground. Within 200 ft horizontally, what is the §107.51 altitude limit alone?","580 ft AGL","400 ft MSL","800 ft AGL","Beyond 400 ft from every structure over flat open ground, what is the usual Part 107 altitude cap?","400 ft AGL","500 ft AGL","1,200 ft MSL"],["Speed","The standard maximum groundspeed is 87 knots or 100 mph. Wind changes speed relative to the ground even when airspeed stays constant.","Which value is the standard maximum groundspeed in knots?","87","100","120","An aircraft flies at 80 kt airspeed with a direct 12 kt tailwind. What about groundspeed?","92 kt exceeds the usual limit","80 kt is the only speed that matters","68 kt is below the limit"],["Flight visibility","The minimum flight visibility is 3 statute miles as observed from the control station. Even with that visibility, the aircraft must remain in visual line of sight.","The airport reports 10 SM but the control station has 2 SM visibility. What follows?","Do not launch under ordinary limits","Use the airport report instead","Fly below 50 ft","A station has 3 SM visibility. Does that permit flying a tiny drone three miles away regardless of sight?","No, visual contact requirements still apply","Yes, 3 SM defines the flight radius","Yes, if GPS is working"],["Cloud separation","Stay at least 500 ft below and 2,000 ft horizontally from clouds. Check both dimensions and actual conditions. A reported ceiling alone cannot establish separation.","What horizontal cloud clearance normally applies?","2,000 ft","500 ft","400 ft","A cloud base is 800 ft above level terrain. At 350 ft AGL, is the vertical margin alone sufficient?","No, only 450 ft remains","Yes, the drone is below 400 ft","Yes, 300 ft is enough"],["Preflight","Assess weather, airspace, restrictions, people, property and ground hazards. Verify control links, power, attachment security and safe condition. Brief crew on contingencies before takeoff.","A flight path crosses an active trail. What belongs in the preflight plan?","People, access and a route avoiding unsafe exposure","Only image overlap","Only launch elevation","The control link fails its check. What should happen?","Resolve and retest before launch","Fly a short mission anyway","Rely solely on recorded waypoints"],["Emergency authority","During an in-flight emergency requiring immediate action, the remote PIC may deviate from Part 107 only to the extent necessary to address it. Provide a written report of that deviation if the FAA requests one.","How far does emergency deviation authority extend?","Only as necessary to handle the emergency","All future flights","Any change that saves time","When must the remote PIC supply a written account of an emergency rule deviation under §107.21?","When requested by the FAA","Always before landing","Only when a client asks"],["Lost link","Know this aircraft’s programmed response before takeoff. Check the home point, recovery path, altitude, obstacles and remaining power. Different configurations may hover, land or return.","What determines the expected response to signal loss?","The configured failsafe and aircraft design","The nearest airport frequency","The color of the controller","A return path crosses taller trees than expected. What should the pilot do before launching?","Reassess the recovery path and settings within legal limits","Assume the aircraft senses all obstacles","Ignore the path unless the link fails"],["Battery safety","Inspect packs for swelling, damage and overheating. Follow manufacturer storage, use and charging guidance. Avoid relying on advertised maximum endurance in adverse conditions.","A battery case bulges. Which choice is appropriate?","Remove it from service and follow manufacturer guidance","Use it for a shorter flight","Compress the case","A return leg may face increasing winds. What is prudent?","Turn back with a larger energy reserve","Use the advertised maximum flight time","Disable battery warnings"],["Maintenance","Check manufacturer instructions and inspect after abnormal events. If the aircraft is unsafe, discontinue flight. A maintenance record helps track recurring faults and component life.","A propeller has a crack near its hub. What is appropriate?","Keep it grounded until corrected and checked","Reduce camera resolution","Use a lower altitude","After a hard landing, which action best supports continued safety?","Inspect for damage before the next flight","Launch immediately to test it","Erase the flight record"],["Crew fitness","Use the IMSAFE check for illness, medication, stress, alcohol, fatigue and emotion. At least 8 hours must elapse after alcohol use. Impairment or a concentration of 0.04 or higher also bars operation.","Six hours after an alcoholic drink, a pilot feels normal. May they fly now?","No, the eight-hour minimum has not passed","Yes, if rested","Yes, with an observer","A pilot is still impaired ten hours after drinking. What applies?","Do not operate while impaired","Elapsed time alone clears the pilot","Fly only in daylight"],["Aeronautical decisions","Use PAVE to examine Pilot, Aircraft, enVironment and External pressures. Set stop criteria before the job. Treat deadline pressure as a hazard that can distort judgment.","The client paid for a boat and insists on finishing before a storm. Which PAVE factor is the client’s demand?","External pressures","Aircraft","Pilot certification","Which practice counters pressure to finish a survey?","Prebrief firm abort criteria","Wait until battery depletion to decide","Let the customer set safety margins"],["Airport communications","CTAF means common traffic advisory frequency. Monitoring can improve awareness near airports without an operating tower. A radio call does not confer authorization or assure all traffic has been heard.","What is the purpose of a CTAF?","Exchange local traffic advisories","Issue drone registrations","Measure wind speed","No radio calls are heard near a nontowered airport. What should you assume?","Traffic may still be present","The pattern is empty","Airspace authorization is automatic"],["Traffic patterns","Downwind parallels the runway opposite the landing direction. Base connects downwind to final. Final aligns with the landing runway. Do not interfere with airport operations.","A pilot announces final for Runway 27. In what general direction is the plane landing?","West","East","North","An aircraft on downwind for Runway 09 generally travels which way?","West","East","South"],["Runway numbers","Runway numbers generally approximate magnetic heading rounded to the nearest ten degrees with the final zero removed. Opposite ends differ by 18. A wind cone extends downwind.","What is the opposite end of Runway 14?","32","04","28","A windsock’s narrow end extends east. Where is wind coming from?","West","East","North"],["Night vision","A steady isolated light may appear to move when stared at in darkness. This is autokinesis. Scan with short shifts and use multiple references. Avoid bright screens that disrupt dark adaptation.","A fixed point of light appears to wander at night. Which illusion fits?","Autokinesis","Density altitude","Parallax from a map scale","What helps preserve dark adaptation during night operations?","Avoid unnecessary bright light","Stare at one light continuously","Use maximum screen brightness"],["One aircraft at a time","Under §107.35, one person may not simultaneously manipulate controls, act as remote PIC or serve as visual observer for more than one unmanned aircraft without appropriate relief. Automation does not remove this limit.","Can one remote PIC simultaneously command two automated mapping drones under ordinary rules?","No","Yes, if both have GPS","Yes, within 100 ft","Can a single observer concurrently serve two independent airborne drone crews under ordinary Part 107 rules?","No, assign separate observers if needed","Yes, with two radios","Yes, when the drones are identical"]]],flat=bank.flat(),$=id=>document.getElementById(id),screen=$('screen'),names=['Regulations','Airspace & charts','Weather','Loading & performance','Flight operations'],ranges=['15–25','15–25','11–16','7–11','35–45'],tabs={study:'Course',charts:'Charts',wx:'Weather',cards:'Flashcards',exam:'Exams',sources:'FAR/AIM & sources'};
const key='zl.uag.1',state={passed:[],known:[],history:[],drills:{},active:null};
function warn(){ $('storage').hidden=false;$('storage').textContent='Saving is unavailable. Keep this page open to retain your current work.'}
try{Object.assign(state,JSON.parse(localStorage.getItem(key)||'{}'))}catch{warn()}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{warn()}}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[j],a[i]]=[a[i],a[j]]}return a}
const btn=(t,fn,cl='')=>'<button type="button" class="'+cl+'" data-act="'+fn+'">'+t+'</button>',link=(to,t)=>'<a class="cta" href="#'+to+'">'+t+'</a>',box=s=>'<section class="box">'+s+'</section>',tag=t=>'<div class="eyebrow">'+t+'</div>',note=t=>'<p class="note">'+t+'</p>',tip=t=>'<div class="tip">'+t+'</div>',row=t=>'<div class="row">'+t+'</div>',heading=(title,copy)=>'<h2>'+title+'</h2><p>'+copy+'</p>';
const refs=[
['FAA · Become a certificated remote pilot','https://www.faa.gov/uas/commercial_operators/become_a_drone_pilot'],
['FAA · Remote Pilot Airman Certification Standards, FAA-S-ACS-10B','https://www.faa.gov/training_testing/testing/acs/uas_acs.pdf'],
['FAA · Airman Knowledge Testing Matrix, UAG','https://www.faa.gov/training_testing/testing/testing_matrix'],
['14 CFR Part 107 · Current operating rules','https://www.ecfr.gov/current/title-14/chapter-I/subchapter-F/part-107'],
['FAA · Advisory Circular 107-2A','https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC_107-2A.pdf'],
['FAA · Remote ID and registration','https://www.faa.gov/uas/getting_started/remote_id'],
['FAA · Operations over people and at night','https://www.faa.gov/uas/commercial_operators/operations_over_people'],
['FAA · LAANC authorizations','https://www.faa.gov/uas/getting_started/laanc'],
['FAA · Aeronautical Chart Users’ Guide','https://www.faa.gov/air_traffic/flight_info/aeronav/digital_products/aero_guide/index.cfm'],
['FAA · Testing supplement FAA-CT-8080-2H, Legend 1 and Figures 20 & 24','https://www.faa.gov/sites/faa.gov/files/training_testing/testing/supplements/sport_rec_private_akts.pdf'],
['FAA · Remote Pilot Study Guide, technical chapters 2–5 and 7–10','https://www.faa.gov/sites/faa.gov/files/uas/resources/policy_library/remote_pilot_study_guide.pdf'],
['NOAA · Aviation Weather Center product guide','https://aviationweather.gov/help/data/'],
['FAA · Temporary flight restrictions','https://tfr.faa.gov/'],
['14 CFR Part 89 · Remote identification','https://www.ecfr.gov/current/title-14/chapter-I/subchapter-F/part-89'],
['FAA · Register a drone','https://www.faa.gov/uas/getting_started/register_drone'],
['FAA · IACRA application portal','https://iacra.faa.gov/'],
['FAA · NOTAM Search','https://notams.aim.faa.gov/notamSearch/'],
['FAA · Pilot’s Handbook of Aeronautical Knowledge (2023) · FAA-H-8083-25C','https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/faa-h-8083-25c.pdf'],
['FAA · October 2025 handbook addendum (MOSAIC)','https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/PHAK_Addendum_(MOSAIC).pdf'],
['FAA · Airplane Flying Handbook (2021) · FAA-H-8083-3C','https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/00_afh_full.pdf'],
['FAA · Airplane Flying Handbook · 2025 MOSAIC addendum','https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/AFH_Addendum_(MOSAIC).pdf'],
['eCFR.gov · Title 14, Aeronautics and Space','https://www.ecfr.gov/current/title-14'],
['FAA · Aeronautical Information Manual (AIM) website','https://www.faa.gov/air_traffic/publications/atpubs/aim_html/'],
['FAA AIM · Chapter 11 · UAS introduction','https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap11_section_1.html']
],ref=i=>'<a class="ref" target="_blank" rel="noopener noreferrer" href="'+refs[i][1]+'">'+refs[i][0]+' ↗</a>',sourceGroups=[[3,4,5,6,13,14],[3,7,8,9,12,16],[10,11,3],[10,4],[3,4,10]];
const intro=[
['Who can fly the mission?','A nonprofit asks you to map shoreline erosion for a report. The purpose of the flight matters even if nobody pays you. A project serving the organization generally falls outside the strictly recreational exception. Before choosing a launch point, identify the pilot, the aircraft and the applicable rules.','Weigh the camera, guards and aircraft together. Check registration and Remote ID separately. Then ask whether your route crosses anyone or continues after dark. A single yes can change the plan.'],
['What airspace will you occupy?','A launch beside a river can sit beneath an airport shelf. Looking only at a circle around an airport can mislead you. Find the launch site, read the boundary, identify the floor and ceiling, then compare them with the altitude of your aircraft.','AGL measures height above the ground beneath you. MSL measures altitude relative to mean sea level. Add ground elevation to AGL before comparing with a shelf. Check active times and restrictions even if you are below it.'],
['Can the weather change before you land?','A calm launch over a Florida estuary can turn into a headwind on the return leg. Read a time-stamped observation, compare it with the forecast for the entire mission and look for changes at the water’s edge.','Read in order. Locate the station and time, then wind, visibility, weather and clouds. Check temperature against dew point. Write down the first change that would make you turn back.'],
['Can the aircraft get home?','An extra sensor gives you richer imagery but leaves less thrust and energy for the return leg. Hot air, a heavier load and a headwind can all work against you at once. Use the aircraft’s actual performance data.','At 15 kt into 5 kt of wind, groundspeed is 10 kt. One nautical mile takes 6 minutes. A tailwind in the opposite direction cuts that leg to 3 minutes. Add survey, climb, landing and reserve time before deciding whether the plan works.'],
['How will the crew respond?','Picture a helicopter coming down the coastline while your drone is collecting images. Your crew needs a clear call, a safe exit path and someone responsible for making the decision. Agree on these before the propellers turn.','Brief an alternate landing area, link-loss behavior, battery reserve and who can call a stop. Check weather, authorizations and aircraft condition. A programmed route cannot see every hazard.']
];
const spots=[
[0,513,693,'Norfolk core','Read the magenta 40 over SFC. Where does controlled airspace begin?','At the surface','At 400 ft','At 4,000 ft','SFC is the floor. The 40 above it sets the top at 4,000 ft MSL.'],
[0,505,573,'Northern shelf','Read 40 over 12. Which altitude is the lower boundary?','1,200 ft MSL','12 ft AGL','4,000 ft MSL','Read the bottom number in hundreds of feet MSL. Check the airspace underneath separately.'],
[0,338,685,'Western shelf','Which vertical range does 40 over 20 describe?','2,000–4,000 ft MSL','20–40 ft AGL','Surface to 2,000 ft','The western floor is higher than the northern floor. Both shelves have the same ceiling.'],
[0,960,975,'Offshore area','What does WARNING W-50B call out?','Potentially hazardous offshore activity','A Class B shelf','An airport weather station','W designates warning airspace. Review published activities, dimensions and times.'],
[1,670,860,'Greenville','The dashed blue boundary contains a boxed 30. What is its active class?','Class D','Class E','Class C','Dashed blue identifies Class D. The boxed number gives the ceiling in hundreds of feet MSL.'],
[1,1138,343,'Tower pair','Read 981 (500). How high is the top above mean sea level?','981 ft MSL','500 ft MSL','481 ft MSL','The ground elevation is approximately 481 ft MSL. The obstacle adds 500 ft.'],
[1,1243,670,'Sulphur Springs','Which number gives the AWOS-3 frequency?','118.35 MHz','123.075 MHz','489 MHz','Follow the AWOS-3 label. The 489 on the next line is the airport elevation in feet MSL.'],
[1,655,1070,'Skinner field','What does the circled R beside SKINNER (Pvt) indicate?','Private-use airport','Restricted airspace boundary','Public refueling point','The circled R identifies a private-use airport. A restricted area has a boundary and an R-number designation.']
];
const weather=[
['Fort Myers · Gusts','METAR|Routine observation;KFMY|Page Field, Fort Myers;151753Z|Day 15 at 17:53 UTC;24012G21KT|From 240° true at 12 kt, gusting to 21 kt;10SM|10 statute miles;SCT020|Scattered clouds at 2,000 ft AGL;BKN045|Broken layer at 4,500 ft AGL, the ceiling;30/24|30°C with dew point 24°C;A2992|Altimeter 29.92 inches of mercury','What peak gust is reported?','21 kt','12 kt','24 kt','G introduces the gust value. Compare gusts as well as sustained wind with aircraft limitations.'],
['Naples · Mist','METAR|Routine observation;KAPF|Naples, Florida;161153Z|Day 16 at 11:53 UTC;00000KT|Calm wind;2SM|2 statute miles;BR|Mist;BKN004|Broken ceiling at 400 ft AGL;23/23|Temperature and dew point both 23°C;A3001|Altimeter 30.01 inches of mercury','If visibility at the control station matches this report, does it meet the ordinary minimum?','No, it is below 3 SM','Yes, wind is calm','Yes, the ceiling is broken','Two statute miles is below the minimum. Nearby observations cannot substitute for the actual control station assessment.'],
['Punta Gorda · Storms','SPECI|Special observation;KPGD|Punta Gorda;162022Z|Day 16 at 20:22 UTC;19018G32KT|From 190° true at 18 kt, gusting to 32;1 1/2SM|One and a half statute miles;+TSRA|Thunderstorm with heavy rain;BKN009CB|Broken cumulonimbus at 900 ft AGL;OVC030|Overcast at 3,000 ft AGL;25/24|25°C with dew point 24°C;A2984|Altimeter 29.84 inches of mercury','What is the lowest reported ceiling?','900 ft AGL','3,000 ft AGL','90 ft AGL','BKN009CB is the lowest broken layer. The storm and visibility independently make this a hazardous example.'],
['Southwest Florida · TAF','TAF|Airport forecast;KRSW|Southwest Florida International;151730Z|Issued day 15 at 17:30 UTC;1518/1618|Valid from day 15 at 18 UTC until day 16 at 18 UTC;21010KT|Wind from 210° true at 10 kt;P6SM|More than 6 statute miles;SCT030|Scattered at 3,000 ft AGL;TEMPO|Temporary changes follow;1519/1522|Day 15 from 19 to 22 UTC;2SM|Visibility 2 statute miles;TSRA|Thunderstorms with rain;BKN015CB|Broken cumulonimbus at 1,500 ft AGL;FM152300|New prevailing conditions from day 15 at 23 UTC;08005KT|From 080° true at 5 kt;P6SM|More than 6 statute miles;SCT040|Scattered at 4,000 ft AGL','Which group describes conditions to consider at 20:00 UTC on day 15?','Temporary storms are possible','The 23 UTC wind is already prevailing','The forecast has expired','The TEMPO window includes 20 UTC. Forecast conditions can differ from observations.'],
['Cool morning · Negative values','METAR|Routine observation;KDEN|Denver International;091453Z|Day 9 at 14:53 UTC;VRB03KT|Variable wind at 3 kt;6SM|6 statute miles;-SN|Light snow;FEW008|Few clouds at 800 ft AGL;OVC025|Overcast ceiling at 2,500 ft AGL;M03/M05|Temperature −3°C and dew point −5°C;A3010|Altimeter 30.10 inches of mercury','What is the temperature–dew point spread?','2°C','8°C','−5°C','Subtract −5 from −3. The small spread and snow warrant close attention to visibility and equipment limits.']
];
let page='study',unit=0,place=0,wx=0,deck=[],face=false,ci=0,filter='all',timer,review=null,reviewIndex=0,position=0,zoom=1;
const countDone=()=>state.passed.length, byGroup=id=>bank.findIndex(g=>g.includes(flat[id]));
const cases=[
['A beach festival below the route','A lightweight camera drone is registered and the airspace request is approved. Does that settle whether you can hover over the crowd?','No. Check the people rules separately. Unless an exception or waiver applies, use a qualifying category and meet its operating conditions. Sustained flight over an open-air assembly under Categories 1, 2 or 4 requires Remote ID compliance. Category 3 cannot be used over an open-air assembly. A route clear of the gathering may be the best choice.'],
['A river below a shelf','Terrain is 250 ft MSL and the flight plan calls for 300 ft AGL. A Class C shelf begins at 1,200 ft MSL. Will this leg enter it?','250 + 300 = 550 ft MSL, which is below that shelf. Check underlying airspace, changes in terrain, airspace effective hours, NOTAMs and active restrictions. A shelf calculation alone never clears a flight.'],
['Clouds over the transect','At the launch site, clouds are 750 ft above flat terrain. Would 300 ft AGL leave enough vertical separation?','750 − 300 = 450 ft. That falls short of 500 ft. Lowering the route could address this one calculation, but you still need horizontal clearance, visibility, visual contact and a safe path clear of obstacles.'],
['Mapping the far bank','A survey requires a 2 NM outbound leg and a 2 NM return at 15 kt airspeed. Wind along the route is 5 kt. You have 20 minutes of usable endurance before reserve. How much time remains for imaging?','At 20 kt the outbound leg takes 6 minutes. At 10 kt the return takes 12. That leaves just 2 minutes before accounting for takeoff, positioning and landing. Shorten the route or divide the work.'],
['A boat survey','Can a pilot fly from a moving boat across a busy marina under the ordinary moving-vehicle provision?','No. Operating from a moving land or water vehicle requires a sparsely populated area and no transportation of another person’s property for compensation or hire. Operating from a moving aircraft is prohibited under the ordinary rule. Check §107.25 separately from rules on flight over moving vehicles.']
];
const readings=[["25","1-10","Choosing a source","Compare a handbook, an advisory circular and a regulation. Which would you check to decide whether a flight is legal?","Use the handbook to understand a concept and the current regulation to check the requirement. For remote pilot certification follow the FAA’s drone-specific pathway.","0"],
["360","14-26","Aircraft identification","Compare the ADS-B traffic discussion with Remote ID. Can a nearby Remote ID broadcast tell you every aircraft on a collision course?","No. The systems serve different purposes. The traffic display can omit aircraft, and Remote ID helps identify drones. Keep scanning visually.","5"],
["445","17-23","Scanning at night","Study Figure 17-18. Imagine a dim drone over dark water. How would you change your scan if the light seemed to drift?","Look slightly off center and compare the light against several references. Then evaluate night lighting and permission to fly over people separately.","6"],
["47","2-8","External pressure","Read through the PAVE checklist in Figure 2-7 on page 2-10. Which pressure could tempt a crew to follow a car through traffic?","The need to deliver a continuous shot can distort judgment. Plan a replacement shot, then check the specific vehicle rules before filming.","3"],
["43","2-4","Risk versus outcome","Use Figure 2-3 to identify a hazard after a hard landing. Does avoiding injury mean the same flight is safe to repeat?","No. Inspect for damage and address the cause. Evaluate the actual event separately under §107.9, even if the crew rates future risk as low.","3"],
["389","16-2","Sectional chart legend","In Figure 16-1, find the legend before looking at the map. Which key would you use to distinguish an airport from an isolated obstacle?","Compare the airport and obstruction symbols first. Only then interpret the numbers beside the symbol. Practice on the FAA testing chart in the chart lab.","8"],
["377","15-2","Airspace in profile","In Figure 15-1, trace a vertical line from a point under an outer shelf. Why might a nearby airport and your launch point have different rules?","The shelf can leave another airspace class beneath it. Identify the class at your actual height, then apply §107.41.","3"],
["378","15-3","Where controlled airspace starts","Compare the Class D and E descriptions with the profile one page earlier. Does every Class E area extend to the surface?","No. Find the floor first. For drone authorization, distinguish surface airspace designated for an airport from elevated Class E.","7"],
["380","15-5","Busy military airspace","Compare Figure 15-5 with Figure 15-7 on the following page. Which drawing identifies a route rather than an area?","Figure 15-7 shows military training routes. Scan beyond the chart line and consider whether a different survey time would reduce the risk.","8"],
["381","15-6","Temporary restrictions","Read the TFR discussion. If a new restriction appears after you obtain an authorization, what must you compare?","Compare the effective times, geographic boundary, altitude and exceptions with the whole flight. Obtain the current notice before making the decision.","12"],
["316","13-6","Read a METAR","Cover the handbook explanation and locate the station, UTC time, wind and visibility. Which two digits tell you the day?","The first two digits of the time group identify the UTC day. Use Figure 13-5 on the next page to interpret weather codes.","11"],
["299","12-15","Fog after a clear night","In Figure 12-21, consider what happens as the ground cools. How could a nearby station report good visibility while your launch site disappears in mist?","Local cooling can bring the air just above the ground to saturation. Moisture and temperature can differ over short distances. Check the actual launch and recovery area.","11"],
["319","13-9","Time in a TAF","Find the issue time and validity interval. Which one tells you whether the forecast covers tomorrow’s return flight?","The validity interval. Move through the change groups in order and check whether temporary conditions overlap the return.","11"],
["307","12-23","Thunderstorm development","Trace the arrows in Figure 12-28. Which stage shows air moving both up and down, and why does that matter outside the rain?","During the mature stage, descending air can spread outward along the ground. A gust front may reach the drone before the rain does.","11"],
["293","12-9","A coastal flight","Compare the two panels in Figure 12-13. For a drone returning from offshore, which near-surface flow creates a headwind?","An offshore land breeze opposes the trip toward shore. Check actual observations because a larger weather system can overwhelm the local circulation.","11"],
["260","11-4","Density altitude","Keep the field elevation fixed and raise the temperature. What changes for the aircraft?","Lower density makes the aircraft perform as though it were at a higher altitude. Check the manufacturer’s data for the available thrust and payload margin.","4"],
["246","10-2","Payload and balance","In Figure 10-1 compare lateral and longitudinal imbalance. Can removing a sensor improve endurance but worsen balance?","Yes. Removing mass reduces the lift required but can move the balance point away from the permitted range. Recheck both limits.","4"],
["250","10-6","The lever principle","Use Figures 10-2 and 10-3 to predict the effect of moving a camera twice as far from the datum on the same side.","Its moment doubles while its weight stays constant. Recalculate total moment divided by total weight to locate the new balance point.","4"],
["131","5-34","Bank angle and load","Start with Figure 5-52, then follow the graph in Figure 5-54 on the next page. Why does a steeper level turn raise a fixed-wing aircraft’s stall speed?","Tilting lift reduces its vertical component. Maintaining altitude requires more lift and a higher load factor. A wing can reach its critical angle at a higher speed.","10"],
["396","16-9","Air motion and ground track","Compare Figures 16-13 and 16-14. What changes when the wind shifts from directly behind the drone to its side?","A crosswind pushes the ground track sideways. Correcting the heading uses part of the available airspeed, so recalculate the time home.","4"],
["62","2-23","Crew resources","Read the resource and workload discussion. If the pilot is absorbed in camera settings, who is watching the approach path?","Brief a specific scan assignment and an immediate warning call. The pilot in command retains responsibility even when tasks are shared.","3"],
["208","8-6","Altitude references","Read the types of altitude. A display shows height relative to the launch point. What happens to clearance if the terrain rises?","Clearance shrinks at a constant displayed height. Compare height with the ground directly below and keep chart elevations on a common reference.","3"],
["70","2-31","Monitoring automation","Read the automation cautions. When would a correctly programmed return route become dangerous?","An unexpected obstacle or a changed recovery point can invalidate the original plan. Brief the failure response and know when to intervene.","4"],
["81","3-10","Hidden damage","Read the discussion of composite materials. A drone arm looks intact after a hard impact. Is appearance enough to clear it?","Impact damage can extend beneath the surface. Follow the model’s inspection instructions and resolve any uncertainty before flight.","4"],
["44","2-5","Hazardous attitudes","Use Figure 2-4 to name the attitude behind “I have flown in worse weather dozens of times, so it cannot happen to me.”","Invulnerability. Replace the assumption with an objective wind limit and invite the observer to challenge the launch decision.","10"],
["355","14-21","Airport traffic","Start with the wind indicators in Figure 14-37 and continue into the traffic pattern discussion. Where should you look for a plane on final for runway 27?","Look east of the runway for traffic approaching toward the west. Check for other traffic as well, including aircraft flying a different pattern.","9"],
["445","17-23","Vision in low light","Use Figure 17-18 to plan a scan. Why can a faint target be harder to see when you stare straight at it?","The center of vision is less sensitive in dim light. Look slightly to the side and scan in overlapping sectors. Recover safely if you lose reliable visual cues.","6"]];
const historic='<p><strong>Reading note · p. 15-11</strong> The <a target="_blank" rel="noopener noreferrer" href="'+refs[17][1]+'#page=386">UAS paragraph on PDF page 386</a> still describes Part 107 as forthcoming in 2016. That statement is outdated. Use '+ref(3)+' for the rules in effect today.</p>';
const bookIntro=()=>box(tag('Start here · Your FAA reading companion')+'<h3>Pilot’s Handbook of Aeronautical Knowledge</h3><p>The FAA’s 2023 handbook (FAA-H-8083-25C, or PHAK) explains how pilots think, how aircraft fly and how to read the sky. Find the risk diagram in section 1.5 or on handbook page 2-4. Imagine wind picking up during a shoreline survey. What could go wrong, and what would make you land?</p>'+bookLink(4)+'<p>Each section pairs a short reading with a drone scenario. Use the printed page number if your PDF viewer opens at the cover. Many examples involve crewed aircraft. For drone rules, use current Part 107 and Part 89. The FAA also publishes a 2025 MOSAIC addendum covering changes affecting sport pilots and aircraft certification.</p>'+ref(17)+ref(18)+historic+ref(13)+'<h3>Airplane Flying Handbook</h3><p>What might an airplane do next? Use this second FAA handbook to see a flight from the cockpit. Find Figure 8-1 in section 5.6 or on handbook page 8-2. Trace the turn onto final, then picture where a drone survey could cross that path. The examples below use airplane maneuvers to explain shared hazards. Follow your drone’s own manual for operating and emergency procedures.</p>'+ref(19)+ref(20));
function bookLink(k){
 const [pdf,printed,title]=readings[k];
 return '<a class="ref phak" target="_blank" rel="noopener noreferrer" href="'+refs[17][1]+'#page='+pdf+'">FAA PHAK · p. '+printed+' (PDF '+pdf+') · '+title+' ↗</a>'
}
const airplaneLessons={
 "2": [
  "220",
  "11-3",
  "Twilight vision",
  "The sun has set and you can see the drone’s light. Which other visual cues do you need?",
  "Check whether you can judge direction, attitude and nearby hazards. Night vision changes gradually. Meeting a lighting requirement alone does not prove you can maintain visual contact."
 ],
 "3": [
  "108",
  "5-3",
  "Task saturation",
  "A client wants a live video feed while you direct a roadside survey. Which task can wait?",
  "Pause the camera work. Recheck people and vehicle exposure before proceeding. Reducing workload helps you notice when the route no longer meets the plan."
 ],
 "4": [
  "351",
  "18-2",
  "Protecting people",
  "A failing drone might reach the launch pad by crossing a crowd. Why might a pilot be tempted to attempt it?",
  "The desire to save the aircraft can distort judgment. Prioritize people and use the safest available recovery area. Assess reporting obligations afterward."
 ],
 "5": [
  "167",
  "8-3",
  "Traffic pattern indicators",
  "You identify an airport on a sectional. Can you assume every airplane will turn left?",
  "No. Compare Figure 8-2 with the published airport information. Right traffic may be specified. Keep the drone clear of both expected and unexpected traffic."
 ],
 "7": [
  "165",
  "8-1",
  "Traffic without a tower",
  "You hear no transmissions at a nearby non-towered airport. Does that tell you the approach is clear?",
  "No. The traffic pattern helps you predict where to look. Maintain a visual scan and avoid interfering with airport operations regardless of tower status."
 ],
 "9": [
  "181",
  "9-10",
  "A landing can change",
  "An airplane on short final starts climbing again. Does your authorization reserve a corridor for the drone?",
  "No. A go-around can bring a climbing airplane along the runway and beyond it. Yield and recover safely. Keep departure paths in mind when planning."
 ],
 "13": [
  "107",
  "5-2",
  "Unexpected loss of control",
  "A cell is building beyond the far edge of your survey. Why consider ending the flight before rain arrives?",
  "Wind shear can change the airflow abruptly. Leave recovery time before outflow reaches the site. The airplane examples explain the hazard, while the aircraft manual governs your drone’s limits."
 ],
 "14": [
  "149",
  "7-3",
  "Wind drift over a shoreline",
  "In Figure 7-1, compare the direction the airplane points with its path. What could happen on a flight parallel to the beach?",
  "An onshore crosswind can push the ground track toward beachgoers. Check the actual track against a fixed landmark and leave a buffer."
 ],
 "15": [
  "133",
  "6-1",
  "Hot-day takeoff",
  "Why might a crewed airplane use more runway on a hot day? Which part of that lesson applies to a quadcopter?",
  "Thin air reduces performance. A quadcopter needs no runway, but may have less thrust margin for a climb. Use its own performance data."
 ],
 "16": [
  "103",
  "4-17",
  "Changing the mission",
  "If a hot afternoon and heavy sensor leave little climb margin, what choices can you make before launch?",
  "Reduce the load, wait for cooler conditions or postpone. Recheck the new configuration and flight budget instead of transferring an airplane performance chart to the drone."
 ],
 "17": [
  "41",
  "2-4",
  "Configuration records",
  "You replace the original camera with a heavier one. What should change in your planning records?",
  "Record the installed payload, its location and the new total weight. Check balance and attachment against manufacturer limits. An old calculation describes the old configuration."
 ],
 "18": [
  "35",
  "1-14",
  "Angle of attack",
  "Look at Figure 1-15. Can a fixed-wing aircraft stall while its nose points down?",
  "Yes. The critical angle is measured relative to the approaching airflow. Nose position relative to the horizon alone cannot tell you whether a wing is stalled."
 ],
 "19": [
  "150",
  "7-4",
  "Turning in wind",
  "Study Figure 7-2. Why might a constant turn fail to stay centered over a survey marker?",
  "Wind carries the aircraft across the ground during the turn. Check the downwind edge of the planned route and the return leg before flying a circular survey."
 ],
 "20": [
  "32",
  "1-11",
  "Divide the scan",
  "Use Figure 1-11 to divide the sky between a pilot and observer. What happens at their shared boundary?",
  "Overlap the scan sectors and agree on a traffic call and acknowledgment. The observer’s assistance leaves the remote pilot responsible for the flight."
 ],
 "21": [
  "168",
  "8-4",
  "Base to final",
  "An airplane is turning from base toward final. Is staying below 400 feet enough to avoid a conflict?",
  "No. Landing aircraft routinely fly low. Keep clear of the approach and yield well before your paths could meet."
 ],
 "22": [
  "350",
  "18-1",
  "Early landing decisions",
  "The aircraft still responds, but the battery is dropping unusually quickly. When should you consider an alternate landing area?",
  "Act while you still have options. Compare the nearest safe recovery site with the route home, follow the drone’s emergency guidance and protect people first."
 ],
 "23": [
  "39",
  "2-2",
  "Visual inspection",
  "Use Figure 2-2 as a starting point. What would you inspect on a drone instead of following an airplane walkaround exactly?",
  "With power isolated, inspect arms, propellers, motor mounts and payload attachments. Check battery condition and follow the model-specific checklist before arming."
 ],
 "24": [
  "36",
  "1-15",
  "Checklist discipline",
  "A phone call interrupts your preflight checks. How can you avoid skipping a step?",
  "Return to a known checkpoint or restart the sequence. Use the written checklist to verify critical items before launch."
 ],
 "25": [
  "166",
  "8-2",
  "Trace a traffic pattern",
  "Follow Figure 8-1 with your finger. After a left downwind call for runway 27, where would you expect the airplane to turn next?",
  "Expect a left turn north onto base east of the airport, then west onto final. Use that prediction to direct your scan, never as a guarantee."
 ],
 "26": [
  "222",
  "11-5",
  "A dark shoreline",
  "Read about the featureless terrain illusion. Why can lights across open water give a misleading sense of distance?",
  "Dark water removes surface detail and depth cues. Establish visible references before dusk and recover early if you cannot judge the drone’s position reliably."
 ]
};
function airplaneLesson(k){
 const art=paths[k].slice(1).filter(x=>x[0]==='a').map(embedded).join('');if(!airplaneLessons[k])return art;
 const [pdf,page,title,prompt,reason]=airplaneLessons[k];
 return '<section class="why airplane">'+tag('Airplane Flying Handbook · FAA-H-8083-3C')+art+'<a class="ref" target="_blank" rel="noopener noreferrer" href="'+refs[19][1]+'#page='+pdf+'">'+title+' · p. '+page+' (PDF '+pdf+') ↗</a><p>'+prompt+'</p><details><summary>What this means for a drone pilot</summary><p>'+reason+'</p></details></section>'
}
function bookCard(k){
 const [,,title,prompt,explain,source]=readings[k];
 return '<section class="why book">'+tag('FAA reading · Pilot’s Handbook of Aeronautical Knowledge')+paths[k].slice(1).filter(x=>x[0]==='p').map(embedded).join('')+bookLink(k)+(k===6?historic:'')+'<p>'+prompt+'</p><details><summary>Apply it to a drone flight</summary><p>'+explain+'</p>'+ref(source)+'</details></section>'
}
function cardBook(id){
 const g=byGroup(id),j=bank[g].indexOf(flat[id]);
 return bookLink(g*5+groups[g].findIndex(s=>s[1].split(' ').includes(String(j))))
}


const goals=["Pilot eligibility", "Standard Remote ID", "People below at night", "Moving vehicles", "Accident reporting", "Aeronautical charts", "Airspace classes", "Class E", "Special use airspace", "ATC authorization", "METAR observations", "Fog", "TAF forecasts", "Storms and microbursts", "Wind and currents", "Density altitude", "Changes in load", "Balance and stability", "Loading and performance", "Performance data", "Visual line of sight", "Altitude limits", "Lost control link", "Preflight inspection", "Hazardous attitudes", "Traffic patterns", "Night vision"];
const figures={"p25": ["1-15", "1-10", "The FAA lists several kinds of pilot handbooks. Use them for background and check the current rule for certificate requirements.", 1225, 2143], "p360": ["14-44", "14-26", "Two aircraft point into the wind while following different tracks. A traffic advisory describes relative position. Remote ID serves a separate identification purpose.", 1225, 939], "p445": ["17-18", "17-23", "Overlapping scan areas help cover the sky. Pause in each area and check faint targets slightly off center.", 1451, 840], "p49": ["2-7", "2-10", "The PAVE checklist groups risks by pilot, aircraft, environment and external pressures. Which one could push you to keep filming?", 1451, 984], "p43": ["2-3", "2-4", "Follow the risk management cycle from identifying hazards to reviewing the outcome. Reassess the original hazard even after a safe landing.", 1225, 1307], "p389": ["16-1", "16-2", "The sectional legend sits beside a sample map. Match one airport symbol to its key before interpreting the numbers. Historical chart for study only.", 1451, 1083], "p377": ["15-1", "15-2", "In this side view the upper shelves spread beyond the surface cores. Trace a vertical line up from the launch site to identify the first boundary.", 1451, 600], "p378": ["15-2", "15-3", "The prohibited area near Camp David has a marked boundary. Compare this designation with the lines for controlled airspace. Historical example only.", 1205, 796], "p380": ["15-5", "15-5", "The Camden Ridge military operations area is outlined on this training chart. Trace its edge before looking up activity and altitude limits.", 1451, 917], "p381": ["15-7", "15-6", "A military training route crosses the sectional. Its thin line represents a route along which fast aircraft may appear.", 1267, 786], "p317": ["13-5", "13-7", "Read the METAR key across the columns. A qualifier modifies the phenomenon, so light rain combines a minus sign with RA.", 1451, 804], "p299": ["12-21", "12-15", "Fog fills a valley while the slopes above are clear. Conditions at your launch point may differ from a nearby station.", 1226, 838], "p327": ["13-14", "13-17", "Compare the two forecast maps for different valid times. Apply the same time check to a TAF. These historical charts do not show current conditions.", 1451, 1919], "p307": ["12-28", "12-23", "Arrows show growing, mature and dissipating cells. Find the middle stage where rising and sinking air coexist.", 1451, 864], "p293": ["12-13", "12-9", "The lower arrows reverse between day and night. Trace the near-surface flow to predict which leg could face a headwind.", 1451, 972], "p260": ["11-4", "11-4", "Follow a diagonal pressure-altitude line toward warmer temperatures. Read the rise in density altitude on the vertical axis.", 1225, 2450], "p246": ["10-1", "10-2", "An uneven load can tip an aircraft sideways or shift its balance toward the tail. Consider where a sensor sits as well as its mass.", 1225, 1246], "p250": ["10-3", "10-6", "A 50-pound load on a 100-inch arm produces 5,000 pound-inches of moment. Halving the arm halves the moment.", 1225, 879], "p131": ["5-52", "5-34", "The tilted lift vector has vertical and horizontal components. More total lift is needed to hold altitude in a bank.", 1225, 736], "p396": ["16-13", "16-9", "The same airplane moves at 120 knots over the ground in calm air, 140 with a tailwind and 100 with a headwind.", 1226, 1878], "p63": ["2-19", "2-24", "The cockpit view combines instruments, a checklist and outside traffic. Divide tasks so that screen work never replaces scanning.", 1225, 735], "p205": ["8-2", "8-3", "An altimeter responds to pressure. Its indication alone cannot tell you the distance to rising terrain below.", 1226, 1409], "p68": ["2-23", "2-29", "An autopilot panel shows selected settings. Before launch, verify which mode the aircraft will actually use if the control link fails.", 1206, 735], "p81": ["3-15", "3-10", "This airplane uses composite construction. A smooth exterior can conceal impact damage, including on composite drone parts.", 1225, 899], "p44": ["2-4", "2-5", "Match each hazardous attitude with its antidote. Try replacing a rushed decision with a deliberate pause.", 1451, 984], "p356": ["14-39", "14-22", "Follow the arrows around the runway. Locate downwind, base and final before interpreting a radio call.", 1451, 768], "p295": ["12-17", "12-11", "A microburst spreads outward near the ground. An aircraft crossing the flow can encounter a rapid reversal in wind.", 1451, 648], "a220": ["11-3", "11-3", "The central night blind spot can hide a faint target. Moving your gaze slightly to the side brings it into a more sensitive area.", 1451, 1110], "a351": ["18-1", "18-2", "An airplane has landed in tall vegetation. The emergency priority is protecting people, even when equipment may be lost.", 1451, 1004], "a167": ["8-2", "8-3", "The segmented circle and landing strips show traffic pattern directions. Look for the direction of turns at each runway end.", 1451, 1357], "a149": ["7-1", "7-3", "Compare the airplane’s heading with its path across the ground. A wind from the side changes where the aircraft travels.", 1451, 961], "a103": ["4-16", "4-17", "The altitude and airspeed plot illustrates energy loss. A smaller performance margin leaves fewer recovery options.", 1451, 1494], "a35": ["1-15", "1-14", "As angle of attack increases, airflow separates over the wing. The critical angle depends on airflow relative to the wing.", 1451, 1484], "a150": ["7-2", "7-4", "Wind carries a turning aircraft across the ground. A constant turn through the air can drift away from the intended circle.", 1451, 581], "a32": ["1-11", "1-11", "A cockpit blind area can hide a nearby aircraft. Never assume another pilot has seen your drone.", 1451, 1424], "a39": ["2-2", "2-2", "A pilot checks the aircraft exterior before flight. Use your own aircraft’s checklist to inspect components before applying power.", 1451, 928], "a36": ["1-16", "1-15", "A pilot follows a written checklist. After an interruption, resume from a verified step.", 1451, 932], "a166": ["8-1", "8-2", "The two diagrams compare left and right traffic. Trace each path toward the runway to see where aircraft converge.", 1451, 1546], "a134": ["6-2", "6-2", "The sample performance charts use conditions such as temperature and altitude. These airplane values cannot predict your drone’s limits.", 1451, 747], "a182": ["9-12", "9-11", "Instead of touching down, an airplane climbs away from the runway. The approach path can become a departure path.", 1451, 542], "a223": ["11-4", "11-6", "Red on the aircraft’s left, green on its right and white aft help identify orientation. Keep scanning for changes in position.", 1451, 858], "a31": ["1-10", "1-10", "An airplane passes low over the terrain. Low altitude can bring traffic into the same area as a drone.", 1451, 1120], "a152": ["7-4", "7-6", "A rectangular course follows ground landmarks. Check how the turn at each corner accounts for wind.", 1451, 1014]},paths=[["UA.I.C.K3", "p25", "a36"], ["UA.I.F.K1", "p360", "a32"], ["UA.I.E.K2", "p445", "a220"], ["UA.I.E.K6", "p49", "a152"], ["UA.I.A.K4", "p43", "a351"], ["UA.V.B.K6a", "p389", "a167"], ["UA.II.A.K1", "p377", "a31"], ["UA.II.A.K1d", "p378", "a167"], ["UA.II.A.K2", "p380", "p381", "a32"], ["UA.II.B.K2", "p377", "a182"], ["UA.III.A.K2", "p317", "a149"], ["UA.III.B.K1i", "p299", "a31"], ["UA.III.A.K3", "p327", "a149"], ["UA.III.B.K1e", "p307", "p295", "a103"], ["UA.III.B.K1b", "p293", "a149"], ["UA.III.B.K1a", "p260", "a134"], ["UA.IV.A.K1a", "p246", "a103"], ["UA.IV.A.K1b", "p250", "a39"], ["UA.IV.A.K1", "p131", "a35"], ["UA.IV.A.K2", "p396", "a150"], ["UA.I.B.K10", "p63", "a32"], ["UA.I.B.K21b", "p205", "a31"], ["UA.V.C.K3", "p68", "a351"], ["UA.V.F.K2", "p81", "a39"], ["UA.V.D.K4", "p44", "a36"], ["UA.V.B.K4", "p356", "a166"], ["UA.V.E.K8", "p445", "a223"]];
function embedded(key){
 const [num,page,caption,w,h]=figures[key],a=key[0]==='a',src='fig/'+key+'.webp',title=a?'Airplane Flying Handbook':'Pilot’s Handbook of Aeronautical Knowledge';
 return '<figure class="handfig"><button type="button" data-view="'+key+'" aria-label="Enlarge '+title+' figure '+num+'"><img src="'+src+'" alt="'+caption+'" width="'+w+'" height="'+h+'" loading="lazy"><span>＋ Enlarge figure</span></button><figcaption>'+caption+'<a target="_blank" rel="noopener noreferrer" href="'+refs[a?19:17][1]+'#page='+key.slice(1)+'">FAA · '+title+' · '+(a?'FAA-H-8083-3C':'FAA-H-8083-25C')+' · Fig. '+num+' · p. '+page+' ↗</a></figcaption></figure>'
}
const viewer=document.createElement('dialog');
viewer.onclose=()=>{if(!viewer.open)viewer.replaceChildren()};viewer.id='figureView';viewer.setAttribute('aria-label','Enlarged FAA figure');$('pilot').append(viewer);
screen.addEventListener('click',e=>{
 const b=e.target.closest('[data-view]');if(!b)return;
 viewer.innerHTML='<div class="zoomTools"><button aria-label="Zoom out">−</button><button>Fit</button><button aria-label="Zoom in">＋</button><button autofocus>Close</button></div><div class="pan"></div>';
 const im=b.querySelector('img').cloneNode();im.loading='eager';
 const pan=viewer.querySelector('.pan');pan.append(im);viewer.showModal();
 let level=1;
 function scale(n){level=Math.max(1,Math.min(6,n));im.style.width=(level*100)+'%';im.style.maxHeight=level===1?'65dvh':'none';buttons[0].disabled=level===1;buttons[2].disabled=level===6;buttons[1].textContent=level===1?'Fit':'Fit · '+level+'×'}
 const buttons=viewer.querySelectorAll('button');
 buttons[0].onclick=()=>scale(level-1);buttons[1].onclick=()=>scale(1);buttons[2].onclick=()=>scale(level+1);buttons[3].onclick=()=>viewer.close();scale(1)
});
function explainACS(){
 return '<div class="acsHead"><h2>What is the ACS?</h2><div class="letters">'+['Airman','Certification','Standards'].map(s=>'<div><b>'+s[0]+'</b>'+s+'</div>').join('')+'</div></div><p>The FAA’s <strong>Airman Certification Standards (ACS)</strong> describe what a remote pilot needs to know. Use them as a study checklist. Your FAA knowledge test report can list codes for topics you missed, so you can review the specific concept behind a mistake.</p><p>For example, <strong>UA.I.B.K10</strong> means unmanned aircraft (UA), regulations (I), operating rules (B) and visual line of sight (K10). In section 5.1, ask whether a camera feed alone lets you judge nearby traffic.</p>'+ref(1)
}
const crosswalk=[
['61 65','11-5-1','Compare the qualifications for a first certificate with the requirements for staying current.'],
['89.105 13','11-4-4','Check aircraft registration and the Remote ID requirement separately.'],
['29 39','11-8-3','Check the lighting requirement and whether the route permits flight over people.'],
['25 145','11-8-3','Distinguish flying from a moving vehicle from flying over its occupants.'],
['9','11-8-4','Find the FAA reporting triggers and deadline. Check separate NTSB obligations too.'],
['49','9-1','Use chart information to identify the airspace and nearby hazards before launch.'],
['41','3-2','Compare the planned altitude with the shelf floor. Which class will the drone actually enter?'],
['41','11-4-2','Identify the surface area and decide whether prior air traffic control authorization is required.'],
['45','3-4','Look for the controlling agency and active times of restricted airspace.'],
['41 47','11-4-6','Check both airspace authorization and time-sensitive flight restrictions.'],
['49','7-1','Find the local weather assessment requirement, then practice reading observations.'],
['51','7-1','Check visibility and cloud separation independently of the reported ceiling.'],
['49','7-1','Compare the forecast window with your planned return time.'],
['49','7-1','Identify weather hazards before deciding whether to launch.'],
['49','7-1','Compare the nearest observation with the winds at your launch site.'],
['49','11-8-1','Consider whether the aircraft can operate safely in the expected conditions. Use its manual for performance limits.'],
['49','11-8-1','Find the checks for power and attached loads, then budget for the return leg.'],
['49','11-8-1','Check the attachment and its effect on controllability. Get balance limits from the manufacturer.'],
['15','7-4','Consider safe operation in disturbed air. Use the handbook above for the fixed-wing load calculation.'],
['51 49','7-1','Compare groundspeed with the limit and check power for the flight home.'],
['19 31 33','11-8-2','Identify who is responsible, who maintains visual contact and how the observer communicates.'],
['37 51','11-8-3','Check operating limits and explain how you will yield to approaching traffic.'],
['21 49','11-8-1','Separate planned contingency actions from emergency authority.'],
['15 49','11-8-1','Find the condition-for-safe-operation requirement and the preflight checks.'],
['17 27','8-1','Assess whether illness, medication or fatigue could interfere with safe operation.'],
['43','4-3','Trace a traffic pattern and identify where a drone could interfere with a landing.'],
['29 31','8-1','Check both night lighting and your ability to maintain visual contact.']
];
function aimLink(n){
 const [c,s]=n.split('-');
 return '<a class="ref" target="_blank" rel="noopener noreferrer" href="'+refs[22][1]+'chap'+c+'_section_'+s+'.html'+(n.split('-').length===3?'#'+n:'')+'">FAA AIM · '+n+' ↗</a>'
}
function ruleLinks(parts){
 return parts.split(' ').map(v=>{
 const rid=v.startsWith('89.'),section=rid?v:'107.'+v;
 return '<a class="ref" target="_blank" rel="noopener noreferrer" href="'+refs[rid?13:3][1]+'/section-'+section+'">eCFR · 14 CFR § '+section+' ↗</a>'
 }).join('')
}
function farGuide(){
 return '<section class="why far"><h3>What is FAR/AIM?</h3><p><strong>FAR · Federal Aviation Regulations.</strong> Use the Electronic Code of Federal Regulations (eCFR) to check the current rules in Title 14. Start with Part 107 for small drone operations and Part 89 for Remote ID.</p>'+ref(21)+ref(3)+ref(13)+'<p><strong>AIM · Aeronautical Information Manual.</strong> Use the FAA’s online guide for operating procedures, terminology and how pilots share airspace. Chapter 11 covers unmanned aircraft systems (UAS). The applicable regulation governs legal requirements.</p>'+ref(22)+ref(23)+'<details><summary>Try it · Can I fly near an airport?</summary><p>The ACS tells you what to study. Look up UA.II.B.K2 for air traffic control authorization. Read § 107.41 to identify the airspace requiring prior authorization, then use AIM 11-4-2 for the process. Check current airspace and restrictions for the actual site.</p>'+ruleLinks('41')+aimLink('11-4-2')+'</details></section>'
}
function lessonRules(k){
 const [rules,aim,tip]=crosswalk[k];
 return '<section class="why far">'+tag('FAR/AIM · Use the official sources')+'<p>'+tip+'</p><strong>Federal Aviation Regulations · eCFR</strong>'+ruleLinks(rules)+'<strong>Aeronautical Information Manual · guidance</strong>'+aimLink(aim)+'<details><summary>How do I use FAR/AIM?</summary>'+farGuide()+'</details></section>'
}

function resources(){
 return '<div class="routes">'+tag('Available in this course')+'<h3>What can I use?</h3><p>Read the illustrated lessons here. Tap any handbook figure to enlarge it. The linked PDFs are optional. Use the worksheet and notes to save your answers in this browser.</p>'+[
 ['charts','Sectional charts','Locate airports, obstacles and boundaries.'],['wx','Weather decoder','Translate a METAR observation or TAF forecast.'],['cards','60 flashcards','Review concepts you want to practice again.'],['exam','Two timed practice exams','Try 60 questions and review your answers.'],['sources','FAA resources and ACS index','Find the handbooks, current rules and lesson codes.']].map(([k,t,s])=>'<a href="#'+k+'"><strong>'+t+' →</strong> '+s+'</a>').join('')+'<p>These are study tools. For the official exam, check the FAA testing matrix for permitted aids. The FAA testing supplement contains the reference figures used for exam questions.</p>'+ref(2)+ref(9)+'</div>'
}
function acsIndex(){
 return box(explainACS()+'<h3>Find a lesson by ACS code</h3><p>These are selected study connections from Zirzow Lab. The FAA document above contains the complete list. Chapters unlock in sequence.</p>'+paths.map(([code],k)=>{let u=Math.min(4,Math.floor(k/5)),s=k-5*u+1;return '<a class="ref" href="#lesson-'+u+'-'+s+'">'+code+' · '+(u+1)+'.'+s+' '+courseRows[k][0]+'</a>'}).join(''))
}

function showStudy(){
screen.innerHTML=heading('Your ground school','Work through 27 sections in five chapters. Answer each section check and score 80% on the chapter quiz to advance. Skill labs and exams are always open.') +box(explainACS()+farGuide()+resources())+'<details><summary>Explore the two FAA handbooks and their updates</summary>'+bookIntro()+'</details>'+
box('<div class="row spread"><strong>'+countDone()+' of 5 chapters passed</strong><span>'+state.known.length+' / 60 cards known</span></div><progress aria-label="Study units complete" max="5" value="'+countDone()+'"></progress>'+note('Progress, marked cards and exams save in this browser on this device. No account required.')+(state.active?link('exam','Resume timed exam →'):'')+
'<details><summary>How do I earn the certificate?</summary><p>For a first-time applicant, create an IACRA account to obtain an FAA Tracking Number, schedule UAG at an approved testing center and bring the required identification. After passing, apply in IACRA using Form 8710-13. Follow the FAA instructions for vetting and certificate issuance. Existing Part 61 pilots may qualify for a different path.</p>'+ref(0)+ref(15)+'</details>')+
'<div class="grid">'+names.map((n,i)=>box(tag('0'+(i+1)+' · '+ranges[i]+'% of exam'+(state.passed.includes(i)?' · ✓ Passed':''))+'<h3>'+n+'</h3><p>'+intro[i][0]+'</p>'+link('lesson-'+i,(ready(i)?'Study '+groups[i].length+' sections →':'🔒 Pass chapter '+i+' first')))).join('')+box(tag('Final practice')+'<h3>Two full exam forms</h3><p>60 questions in 120 minutes. Review explanations for every answer after submission.</p>'+link('exam','Choose an exam →'))+'</div>';
}
function quizHTML(r,i=0){return '<div class="quizlet"><h3>'+r[0]+'</h3>'+shuffle([1,2,3]).map(x=>btn(r[x],'check:'+i+':'+x,'opt')).join('')+'<div role="status"></div></div>'}
let checks=[],cleared=new Set();
const extensions=[
['Separate permissions','An airspace authorization grants access under its stated terms. A waiver permits specified deviations from eligible rules when the FAA accepts the safety case. A property owner can grant access to a launch site but cannot grant either FAA permission. Do not carry hazardous materials under ordinary Part 107 rules or drop an object in a way that creates an undue hazard.','Before flying over anyone, distinguish direct participants from spectators. A person taking photos on a sidewalk is not a participant just because you warned them. Check §107.39, including the provisions for protective cover or a stationary vehicle. If relying on Category 3, review its restricted-site and sustained-flight provisions in §107.125.'],
['Read beyond the circle','A military operations area identifies training activity. An alert area signals unusually busy or unusual flying. Military training routes can carry fast aircraft at low altitude. Four-digit route identifiers indicate no segment above 1,500 feet AGL, while a three-digit route includes a segment above that height. Check activity before flight.','A thin guy wire may extend far beyond a tower symbol. Slow down your chart scan at river crossings, towers and power lines. Inspect the actual site from more than one angle. Check the Chart Supplement and NOTAMs for changes to airport operations.'],
['A changing air mass','An approaching cold front can lift warm moist air rapidly and trigger showers, turbulence and thunderstorms. A gradual warm front can bring broad layers of low cloud and precipitation. Compare the expected timing with your recovery window.','On a clear night the ground can cool the air directly above it to the dew point, producing radiation fog. Moist air carried across a colder surface can form advection fog. At the coast, check whether a wind shift could bring that air over the route.'],
['Read the performance table','Suppose an illustrative table lists 26 minutes at zero payload, 21 minutes at 200 grams and 15 minutes at 400 grams in still air. A 400 gram sensor costs 11 minutes compared with the first configuration. A 20 minute route already exceeds that example before you allow for reserve.','Compare the actual aircraft, battery condition, temperature and weight with the manual’s test conditions. Calculate a moment by multiplying weight by distance from the reference datum. With consistent signed arms, total moment divided by total weight gives the center of gravity location.'],
['Traffic, workload and failure modes','A call of “November One Two Three Alpha Bravo, left base, runway two seven” identifies an aircraft on the leg before final. Expect a turn toward a westbound landing. ATIS supplies recorded terminal information. UNICOM can provide airport advisories. Neither substitutes for monitoring traffic visually.','Satellite navigation and the command link can fail separately. Lost positioning can compromise position hold or automated return even if the controller still works. Brief the manufacturer’s procedures and alternate landing sites. If a crew member says “it always works,” challenge that assumption before continuing.']
];
const deepen={
7:['Read the airport environment','A white and green rotating beacon commonly marks a civilian land airport. White and yellow indicates a water airport. A heliport beacon uses green, yellow and white. Look for red obstruction lighting and white strobes but expect unlit wires between towers. Runway edge lights are generally white and taxiway edges blue. A Security Identification Display Area (SIDA) requires approved access and identification. Flight authorization grants no right to enter it.'],
8:['Hazards that a chart may miss','Scout for guy wires and cables between poles. Stay away from thermal plumes over stacks and cooling towers. Avoid flying under unmanned balloons because equipment can hang below or fall. Leave airborne inspection of distressed aircraft to coordinated responders. Precipitation static can disrupt radio reception. If a laser affects the crew, protect vision, recover safely and report the event promptly to ATC or law enforcement and through the FAA laser reporting system.'],
10:['Where the numbers come from','An Automated Surface Observing System (ASOS) or Automated Weather Observing System (AWOS) uses instruments at a fixed site. Obtain the broadcast frequency or phone number from the Chart Supplement. A station samples a limited area. A low cloud over a nearby river might never pass above its sensor. Compare observations, a Flight Service briefing and your own view of the route.'],
13:['Read the weather map','On a surface analysis, blue triangles point in the direction a cold front is advancing. Red semicircles indicate an advancing warm front. Opposite-side symbols indicate a stationary front. Closely spaced lines of equal pressure suggest a stronger pressure gradient. A narrow line of storms can precede the front itself. A microburst is an intense localized downdraft with spreading outflow. A tornado is a violently rotating column reaching the surface. In severe weather abandon the mission and seek shelter.'],
14:['Compare two weather tools','A radar mosaic helps locate recent precipitation. A forecast chart projects conditions for its valid time. Check the time and legend before interpreting color. A radar gap does not guarantee clear air between cells. Hail and lightning can reach beyond a rain core. Freezing rain can rapidly coat rotors, so avoid exposure.'],
22:['If the aircraft flies away','Announce the problem, keep visual track and use the approved recovery procedure. Record the last position, time, altitude, heading and remaining power. If other airspace users are at risk, promptly alert the affected airport or ATC. Contact emergency services for immediate danger. Never chase a drone into a restricted area.'],
26:['Read aircraft lights','A conventional airplane carries red on its left wing, green on its right and white aft. Seeing red to your right and green to your left together may indicate approaching traffic. Yield early. On the ground, avoid bird concentrations, especially near coastal roosts. If birds begin chasing the drone, leave the area safely. Inspect after any strike and use the FAA wildlife strike reporting system in addition to any required accident report.'],

0:['Show your credentials','Carry your remote pilot certificate and identification when exercising privileges. Make required records available on request and allow FAA inspection or testing of the system and demonstration of compliance. False entries, fraudulent copies or altered records can lead to certificate suspension or revocation. Report a permanent mailing address change within 30 days to keep exercising privileges.'],
1:['Separate three kinds of signals','A command link carries instructions. Remote ID broadcasts identification and location. Aircraft surveillance equipment has different rules. Under §§107.52–53, do not operate an ATC transponder or transmit ADS-B Out on a small drone unless the FAA specifically authorizes it. A traffic receiver cannot show every aircraft.'],
2:['Check the actual configuration','For a model approved in multiple categories, use one category at a time and verify the current mode, attachments and label before launch. An older aircraft needs evidence of eligibility too. For Categories 2 and 3, verify that the accepted declaration covers your model and follow the applicant’s operating instructions. For civil twilight outside Alaska use the 30 minutes before sunrise and after sunset. Alaska uses the Air Almanac definition.'],
3:['Flying from a moving platform','Distinguish the vehicle below the drone from the vehicle carrying the pilot. Under ordinary Part 107 rules, operating from a moving aircraft is prohibited. A moving boat or land vehicle requires a sparsely populated area and cannot be used to carry someone else’s property for compensation or hire. Paid carriage also requires careful review of §107.1, including the intrastate limits, and continued visual contact.'],
4:['Keep the right records','For Category 4, track maintenance, preventive maintenance and alterations, including work description, completion date and the person performing the work. Retain those records for the period specified in §107.140. Keep current status records including life-limited components, inspections and applicable airworthiness directives and transfer them with the aircraft.'],
5:['Decode airport data','Try a fictional airport line of 125 L 42. Read 125 feet MSL for field elevation, L for lighting and 42 for a longest runway of about 4,200 feet. Look up lighting restrictions and frequencies in the Chart Supplement. A circled C flags the common traffic advisory frequency. A large number near a tower symbol has a different meaning.'],
9:['Request enough space','Consider a route across adjacent cells marked 100 and 50. A request for 90 feet over both includes a segment above the second value. Lower the route if safe, redraw it or request further coordination. Keep a copy of the authorization and brief the crew on all conditions.'],
12:['Read additional weather products','A PIREP is a report from a pilot. Look for OV (location), TM (UTC time), FL (altitude in hundreds of feet), TB (turbulence) and IC (icing). A report high above you is a clue about the air mass, not a direct measurement at the launch site.'],
15:['Estimate before using the performance chart','For a rough exercise, pressure altitude equals elevation plus 1,000 times the difference between 29.92 and the altimeter setting in inches. At 2,000 feet with 29.72, the result is about 2,200 feet. Standard temperature there is roughly 11°C. At 31°C, add about 120 feet per degree above standard for roughly 4,600 feet density altitude. This shortcut omits humidity.'],
20:['Automation and control','A programmed grid is still a flight under your control. Brief how to pause the mission, regain manual control and respond to a navigation error. A second automated aircraft still counts toward the one-aircraft limit.'],
23:['Who can service it?','Use a person with the skills, tools and instructions for the task. Routine work on a typical noncertificated drone does not generally require an FAA mechanic certificate. Observe any applicable airworthiness and Category 4 requirements. Before night flight test lighting, orientation cues and visibility of the controls.'],
24:['Recognize overload early','Heat and dehydration can erode concentration. Rapid breathing during stress can cause lightheadedness and tingling. Transfer control to a qualified, briefed pilot if possible or land safely. Stop flying and seek appropriate help if symptoms persist. Rate each hazard by likelihood and severity, apply a control and reassess the remaining risk before launch.'],
25:['Make sense of a call','“County traffic, Cessna Four Five Tango, left downwind two seven, County.” The first and last words identify the airport on a shared frequency. The middle tells you who is flying, the leg and the runway. At towered airports controllers sequence traffic. At non-towered fields expect position calls but keep searching for silent traffic. Watch for rotor wash and wake vortices that sink behind larger aircraft and drift with the wind.']
};
function extraDiagram(k,n){
 const chain={1:['Standard ID','Module','FRIA','Pilot position','Launch point','Inside boundary'],3:['Public road','Closed site','Airspace','Follow traffic?','Notify occupants','Check approval'],9:['100 ft cell','Zero cell','Active TFR','Request first','Coordinate','Check exclusion'],12:['15Z','17Z','20Z','Prevailing','TEMPO storms','New FM group'],20:['Remote PIC','Controls','Observer','Commands','Flies drone','Scans sky'],22:['Signal weak','Link lost','Emergency','Recover early','Use briefed plan','Protect people'],23:['Battery','Controller','Motor','Supplies power','Varies speed','Turns rotor']}[k];
 if(!chain)return '';
 return '<path d="M60 65H340" stroke="#9de6da" stroke-width="3"/>'+[0,1,2].map(j=>'<g transform="translate('+(67+133*j)+' 65)" text-anchor="middle" font-size="13"><circle r="17" fill="'+(n===j?'#ffce73':'#9de6da')+'"/><text y="5" fill="#123944">'+(j+1)+'</text><text y="-31">'+chain[j]+'</text><text y="40">'+chain[j+3]+'</text></g>').join('')
}
const courseRows=[
 [
  "From first flight to certificate",
  "0 1 2",
  "Start with the purpose you had before takeoff. Photographing a wetland solely for fun differs from gathering the same images for a conservation group. Volunteer work can fall under Part 107. The aircraft is the drone. The system (sUAS) also includes its controller, communication links and other parts needed to fly it safely. The FAA regulates this shared airspace even above private land.~For the first-time pilot route, obtain an FAA Tracking Number through IACRA, book the Unmanned Aircraft General – Small (UAG) test and bring approved identification. After passing, submit Form 8710-13 in IACRA and wait for certificate issuance before acting as the remote pilot in command. Eligible non-student Part 61 certificate holders with a current flight review can use the FAA training and validation route.",
  "Purpose:An unpaid shoreline survey supports research. Plan under Part 107 in this example.",
  "Mass:52 lb aircraft plus a 3 lb sampler equals exactly 55 lb. The word “less” excludes this combination.",
  "Recency:Training completed in April 2025 covers the rest of that month through April 30, 2027. Refresh before the next flight after that window.",
  "Does an unpaid research flight automatically qualify as recreation?",
  "No, consider the purpose",
  "Yes, payment decides",
  "The mission supports a project beyond personal enjoyment.",
  "A 54 lb drone carries a 1 lb light. Is it below the weight limit?",
  "No",
  "Yes",
  "Count the light. The total must be strictly below 55 lb."
 ],
 [
  "Identity in the sky",
  "3 4 5",
  "Think of registration as the aircraft record and Remote ID as a radio broadcast during flight. Mark the outside with the registration number and carry proof, including a digital copy if preferred. A tiny drone used under Part 107 still requires registration. Check the FAA declaration of compliance for the model and record the correct Remote ID serial number.~A broadcast module adds weight and broadcasts takeoff location rather than live control station location. The pilot must see the aircraft throughout the flight. Check operation before launch. If required broadcasting fails aloft, land as soon as practicable.",
  "Built in:Moving the pilot changes the control station position sent by a standard Remote ID system.",
  "Add-on:Moving the pilot does not move the takeoff point reported by a module.",
  "FRIA:A recognized identification area has a boundary. For the ordinary exception, keep both pilot and aircraft inside and maintain visual line of sight.",
  "Which method transmits the launch point instead of control station position?",
  "Broadcast module",
  "Standard Remote ID",
  "A module records the point where the flight began.",
  "Does a 200 g mapping drone need Part 107 registration?",
  "Yes",
  "No",
  "The light recreational exception does not apply."
 ],
 [
  "Night and people below",
  "6 7 8",
  "A person holding a camera for a documentary is not automatically essential to safe flight. Draw the route and potential fall area before choosing a category. Consider rerouting around bystanders. Protection inside a stationary vehicle or beneath a covered structure must reasonably shield people from a falling aircraft.~Category 2 and 3 use FAA-accepted compliance declarations, labels, injury limits equivalent to 11 and 25 foot-pounds respectively, no exposed rotating parts that would cut skin and no safety defects. These are injury criteria, not a do-it-yourself kinetic energy test. Category 4 requires an airworthiness certificate, compliance with operating limitations and required maintenance. Sustained flight over an open-air assembly under 1, 2 or 4 also requires compliant standard or module Remote ID. Category 3 prohibits that assembly operation.",
  "Dusk:During civil twilight use qualifying anti-collision lighting. At night check training, lighting, airspace and visual references.",
  "Add guards:0.52 lb plus 0.05 lb of guards equals 0.57 lb. This exceeds the Category 1 limit even with protected rotors.",
  "Crowd:A tightly packed concert audience cannot readily move away. Treat it as an open-air assembly and reroute if conditions are unmet.",
  "Can Category 3 hover over an open-air concert assembly?",
  "No",
  "Yes, with Remote ID",
  "Remote ID does not remove the Category 3 assembly prohibition.",
  "Does a 0.54 lb drone with exposed blades that can cut qualify for Category 1?",
  "No",
  "Yes",
  "Both mass and laceration requirements apply."
 ],
 [
  "Roads and permissions",
  "9",
  "Sustained flight includes hovering, circling and repeated passes. A brief one-time transit incidental to a point-to-point flight differs from filming traffic by following cars. Categories 1–3 still require an eligible aircraft and compliance with the underlying category. Category 4 follows its approved limitations.~For Category 3 over people, use a closed or restricted site with everyone on site notified, or avoid sustained flight over anyone except participants or adequately sheltered people. Check moving vehicles separately. Review §§107.200–205 for waiver eligibility. Document the hazard, mitigation, limits and how the crew will maintain equivalent safety.",
  "Road:Following a car on an open highway keeps the aircraft over its occupants. The brief-transit option fails.",
  "Closed site:Check access control and notification of everyone in moving vehicles. A sign alone does not establish eligibility.",
  "Airspace:Even a closed site under Class D surface airspace needs prior airspace authorization. This grants no exception to people rules.",
  "Does an airspace authorization alone allow sustained tracking above public traffic?",
  "No",
  "Yes",
  "Airspace access and vehicle exposure are independent decisions.",
  "What FAA document permits an approved deviation from an eligible operating rule?",
  "Waiver",
  "Facility map",
  "A waiver addresses a specific rule and conditions."
 ],
 [
  "When a flight goes wrong",
  "10 11",
  "First protect people and call emergency services if needed. Once safe, preserve the log, time, location, aircraft details, contact information and estimates. The FAA reporting test has two independent branches. Check people even when the aircraft is undamaged, then check other property. Separately check NTSB notification rules under 49 CFR Part 830, which can require immediate action.~For damaged property use the lower of repair cost including labor and materials or fair market value in a total loss. Separate the drone itself from the property it hit. Keep records of how you determined the amount.",
  "Fence:Repairs cost $480. The drone costs $900 to replace. No injury occurred. Drone cost does not count here.",
  "Window:Repair costs $501 and the window is worth $850. The property trigger is met. Report within ten calendar days.",
  "Person:A brief loss of consciousness triggers reporting even with no property loss. Do not wait for a repair estimate.",
  "With no injury and exactly $500 qualifying damage, is the §107.9 threshold exceeded?",
  "No",
  "Yes",
  "The property test requires more than $500.",
  "How soon must a qualifying injury be reported to the FAA?",
  "Within 10 calendar days",
  "Within 30 working days",
  "Count calendar days under §107.9."
 ],
 [
  "Reading a sectional",
  "7 8",
  "A sectional is a map for visual flight. Begin at the figure number and area named in the question. Find the airport identifier, orient north upward and use the legend before interpreting adjacent numbers. Latitude measures north or south of the equator. Longitude measures east or west of Greenwich. In Florida, larger west longitude values move you left. One minute of latitude spans one nautical mile.~Blue airport symbols generally indicate towered airports and magenta indicates non-towered airports. Look for runway shapes, lighting and frequencies. A star above an obstacle indicates lighting. A large maximum elevation figure summarizes a chart quadrangle. It is neither the local terrain elevation nor a drone altitude limit.",
  "Locate:Between 26°30′ N and 26°40′ N, halfway is 26°35′ N. Use minute ticks on the chart edge.",
  "Read:An obstacle marked 812 (312) reaches 812 feet above mean sea level (MSL) and stands 312 feet above ground level (AGL).",
  "Subtract:812 minus 312 gives 500 feet MSL for the base. A drone 150 feet above that base is at 650 feet MSL.",
  "A tower reads 950 (250). What is the base elevation?",
  "700 ft MSL",
  "250 ft MSL",
  "Subtract height above ground from top elevation.",
  "Which coordinate changes as you move due north?",
  "Latitude",
  "Longitude",
  "Latitude measures angular distance north or south."
 ],
 [
  "Layers above the landscape",
  "0 1 2 3 4",
  "Imagine nested upside-down wedding cakes around busy airports. An outer layer can begin well above you. Trace your exact point horizontally first. Then convert the planned height to the same reference as the printed floor. SFC means surface. A fraction-like label gives ceiling above floor in hundreds of feet MSL. Class A normally starts at 18,000 feet MSL in the contiguous states, far above ordinary drone work.~Check the space underneath each shelf separately. Controlled airspace has air traffic control services under specified conditions. Uncontrolled airspace still has rules, hazards and other users.",
  "Ground:Terrain is 950 feet MSL below a shelf marked 40 over 12. Its floor is 1,200 feet MSL.",
  "Low:At 200 feet AGL the drone is at 1,150 feet MSL, below this shelf. Inspect the underlying airspace.",
  "High:At 300 feet AGL it reaches 1,250 feet MSL. Inside this Class C shelf, obtain authorization before flight.",
  "At 250 ft AGL over 950 ft terrain, are you at the 12 shelf floor?",
  "Yes, exactly 1,200 MSL",
  "No, only 250 MSL",
  "Add terrain elevation and height above it.",
  "Which floor is lower at the same site?",
  "SFC",
  "12",
  "Surface starts at the ground where the 12 shelf is above terrain."
 ],
 [
  "Surface boundaries",
  "5 6",
  "A dashed ring and a shaded band can both look magenta. Follow the line with your finger. Dashes identify a surface boundary. A vignette fades on one side and commonly identifies a transition to Class E beginning 700 feet AGL on the shaded side. Class E often begins at 1,200 feet AGL elsewhere. Verify exceptions on the chart.~A dashed blue Class D boundary commonly has a boxed ceiling in hundreds of feet MSL. A minus sign excludes the stated top. Check the Chart Supplement for part-time towers and what class applies after closing. Never infer Class G just because a radio is quiet.",
  "Blue dashes:Inside an active Class D surface area at 80 feet AGL, obtain prior authorization.",
  "Magenta dashes:Determine if this is Class E designated as a surface area for an airport under §107.41. Check the current FAA airspace map.",
  "Faded edge:Where E starts at 700 AGL and G lies below, a 200 AGL operation remains in G. Still check restrictions.",
  "Does a 700-foot Class E floor alone put a 120-foot AGL flight in E?",
  "No",
  "Yes",
  "The flight stays below that floor.",
  "Which symbol commonly indicates an active Class D surface area?",
  "Dashed blue",
  "Solid blue",
  "Solid blue depicts Class B."
 ],
 [
  "Special use and fast traffic",
  "9",
  "Read the letter, number, altitude limits, active times and controlling agency. A prohibited area protects sensitive locations. A restricted area may contain hazards such as firing or missiles. Obtain the required permission from the using or controlling agency before entering an applicable prohibited or restricted area. A warning area signals hazardous activity offshore.~A military operations area separates certain military activity from instrument traffic. An alert area flags unusual activity. Neither designation alone is a blanket drone clearance or automatic ban. Look for IR and VR military routes. Four digits mean no segment above 1,500 feet AGL. Three digits mean one or more segments higher, possibly with low segments too.",
  "P-:Move the survey outside the protected area unless properly authorized.",
  "R-:Check time, height and agency. Do not assume inactivity just because the sky looks empty.",
  "VR1207:Plan for fast low traffic. Increase scanning and consider changing the time or location.",
  "Which marking suggests a military route entirely at or below 1,500 AGL?",
  "VR1207",
  "VR207",
  "Count the four digits after the letters.",
  "Which chart designation signals a prohibited area?",
  "P-",
  "MOA",
  "A military operations area has different operating considerations."
 ],
 [
  "Planning an authorization",
  "10 11",
  "Plot the whole route including any automatic return climb. A UAS Facility Map cell indicates an altitude the FAA may be able to authorize without further analysis. LAANC means Low Altitude Authorization and Notification Capability. Use a participating provider at supported airports or follow FAA DroneZone procedures when needed. Read approval dates, boundaries, altitude and conditions.~A Notice to Air Missions or Airmen (NOTAM) communicates time-sensitive changes. Read Temporary Flight Restriction (TFR) text for effective UTC times, radius, altitude and exceptions. Wildfire response, VIP movement and major sporting events can close an otherwise familiar route. Respect emergency crews even without a posted restriction.",
  "Cell 100:Plan 80 feet in controlled surface airspace. The map suggests a request height. Submit and await approval.",
  "Cell 0:An automatic approval at a positive height is unavailable here. Seek further coordination or relocate.",
  "New TFR:An overlapping active restriction excludes your flight. An earlier LAANC approval does not override it.",
  "Does a grid marked 200 itself authorize a 90-foot flight?",
  "No",
  "Yes",
  "The grid is planning information. Obtain the actual authorization.",
  "Where should you check for temporary restrictions before launching?",
  "Current TFRs and NOTAMs",
  "An old sectional alone",
  "Temporary restrictions can change after chart publication."
 ],
 [
  "Weather reports from scratch",
  "0 1 2",
  "Start with a nearby station at the Aviation Weather Center. Read left to right. METAR KFMY 151753Z 24012G20KT 6SM -RA SCT020 BKN040 26/24 A2992 describes an observation, not a promise about your launch site. KFMY identifies the station. Z means UTC, the common clock used by pilots. Subtract four hours for Florida Eastern daylight time or five for Eastern standard time. Check for a date change.~Wind is named for where it comes from. A knot is one nautical mile per hour. SM means statute miles. A minus sign before RA means light rain, a plus means heavy, and no sign means moderate. A2992 is an altimeter setting of 29.92 inches of mercury.",
  "Clock:151753Z is the 15th at 17:53 UTC, or 1:53 pm EDT.",
  "Direction:240 means wind from the west-southwest, blowing toward 060 degrees true.",
  "Gust:12G20KT means 12 knots with gusts to 20. Compare the peak and the return direction with aircraft limits.",
  "What does 09008G16KT mean?",
  "From the east, gusting to 16 knots",
  "Toward the east at 16 knots steady",
  "090 is the source direction. G introduces gust speed.",
  "At 121500Z what day is it in UTC?",
  "12th",
  "15th",
  "Read day first, followed by hours and minutes."
 ],
 [
  "Ceilings, moisture and fog",
  "3 4",
  "Imagine dividing the sky into eight equal patches. FEW covers one or two, SCT three or four, BKN five through seven and OVC all eight. Multiply each layer number by 100 for feet above the station. Vertical visibility (VV) into an obscuration can also define a ceiling. A scattered layer can obstruct your route even though it is not a ceiling.~Air cooled to its dew point becomes saturated. Moist air cooling overnight over land can form radiation fog in light winds. Warm moist air crossing cooler water can form advection fog. Mist (BR), fog (FG) and haze (HZ) can hide an aircraft against the horizon. Verify conditions at the controls.",
  "Sky:SCT008 BKN018 OVC035 has a ceiling at 1,800 feet. There are still clouds at 800 feet.",
  "Spread:18/17 gives just 1°C difference. A little cooling could bring saturation. A narrow spread alone does not prove fog.",
  "Clearance:At 400 feet under an 800-foot cloud only 400 feet remain. That fails the 500-foot vertical minimum.",
  "Which layer sets the ceiling in FEW004 OVC012?",
  "1,200 ft AGL",
  "400 ft AGL",
  "Only the overcast layer qualifies in this report.",
  "What does BKN023 mean?",
  "Broken at 2,300 feet",
  "Broken at 230 feet",
  "Cloud heights use hundreds of feet."
 ],
 [
  "Forecast windows",
  "5",
  "A terminal aerodrome forecast (TAF) describes expected conditions within about five statute miles of the airport runway complex. Separate issue time from validity. In TAF KFMY 151120Z 1512/1612 the report was issued on day 15 at 11:20 UTC and covers noon UTC to noon the next day. Find your planned flight and return times inside that interval.~Read forward from the initial conditions. FM followed by day, hour and minute replaces the prevailing forecast. TEMPO modifies the listed elements temporarily within its interval. PROB30 indicates a 30 percent probability for the specified conditions. Read current observations, radar, pilot reports and advisories alongside forecasts.",
  "15Z:FM151400 10008KT P6SM SCT030 applies. Visibility is greater than six statute miles.",
  "17Z:TEMPO 1516/1519 2SM TSRA BKN008CB adds possible thunderstorms with rain, reduced visibility and cumulonimbus. Delay.",
  "20Z:FM152000 18006KT P6SM SCT035 becomes prevailing. Confirm with new observations before reconsidering.",
  "Does TEMPO 1516/1519 include day 15 at 18:30 UTC?",
  "Yes",
  "No",
  "18:30 falls inside the 16–19 UTC window.",
  "Which group begins a new prevailing forecast?",
  "FM",
  "TEMPO",
  "Temporary conditions only modify the specified window."
 ],
 [
  "How a storm grows",
  "6 7",
  "A rising parcel expands and cools. If it remains warmer than surrounding air, it keeps rising. Moisture, unstable air and a lifting trigger can produce thunderstorms. A front, slope or sea breeze can provide the lift. Stable air often favors wide layers of cloud, steady precipitation and poor visibility. Unstable air favors puffy clouds, showers and turbulence.~Condensing moisture releases heat and supports growth. Rain dragging air downward creates downdrafts. A concentrated downburst spreading across the ground can suddenly reverse a headwind. This rapid change in wind over a short distance is wind shear. Land well before the gust front reaches you.",
  "Growing:Towering cumulus signals strong rising air. Reassess early and avoid launching near developing cells.",
  "Mature:Rain, updrafts and downdrafts coexist. Lightning, hail and outflow can extend beyond visible rain.",
  "Dissipating:Downdrafts dominate. The fading cloud can still produce gusts and lightning.",
  "When are strong updrafts and downdrafts present together in the classic storm model?",
  "Mature stage",
  "Initial cumulus stage",
  "Precipitation-driven descent develops alongside the rising current.",
  "What does unstable air encourage?",
  "Vertical growth",
  "Suppression of rising air",
  "Buoyant parcels continue upward."
 ],
 [
  "Local winds and briefings",
  "8",
  "Sunlight heats land faster than water. Air over land rises and cooler marine air flows inland near the surface. At night land can cool faster and reverse the circulation. A roof, tree line or ridge forces wind around it. On the downwind side turbulent eddies can roll an aircraft even when the launch spot feels sheltered.~Compare nearby reports with winds aloft and a local windsock. Review radar timestamps, pilot reports (PIREPs), graphical AIRMETs for widespread hazards and SIGMETs for significant hazards including convective SIGMETs for dangerous convection. Look for cold soaked surfaces and visible moisture near freezing. Ice changes shape, adds mass and reduces thrust.",
  "Morning:An offshore land breeze could push a drone over water. Check the return against that flow.",
  "Afternoon:An onshore wind can make the outbound trip over water harder. Look inland for building clouds.",
  "Behind a roof:The roof shelters your hands from wind. Expect a sudden change climbing above it and turbulence on its lee side.",
  "Where would you anticipate eddies near a ridge?",
  "Downwind of the crest",
  "Only far upwind",
  "Flow can break into turbulent swirls behind terrain.",
  "Which way does a daytime sea breeze usually blow?",
  "Water toward land",
  "Land toward water",
  "Warm rising air over land draws in cooler air."
 ],
 [
  "Air density and lift",
  "0",
  "A wing deflects air to generate lift. A rotor blade is a rotating wing. A hovering aircraft must push air down hard enough to balance its weight. Thin air means less mass in the same volume. A rotor may need higher speed or blade pitch to produce the same thrust, leaving less reserve for climbing.~Pressure altitude is altitude relative to standard pressure. Density altitude adjusts it for nonstandard temperature and represents how high the air behaves in a standard atmosphere. Hot, high, humid conditions and lower pressure reduce density. Use manufacturer performance data for actual limits.",
  "Baseline:At sea level on a cool day the aircraft hovers comfortably. Record power and battery trend.",
  "Heat:At the same field on a hot afternoon density altitude rises. Expect less climb margin.",
  "Elevation:Move to a high plateau with the same temperature. Lower pressure compounds the loss. Reduce load or postpone.",
  "Which day generally gives more thrust margin at the same field and pressure?",
  "Cool dry morning",
  "Hot humid afternoon",
  "Denser air lets the propeller accelerate more mass for the same volume.",
  "What happens to density altitude as air warms at constant pressure?",
  "It rises",
  "It falls",
  "Warmer air is less dense."
 ],
 [
  "Payload and endurance",
  "1",
  "Weight acts downward. In a steady hover total rotor thrust balances weight. Add a mapping sensor and the motors must work harder. Endurance means time aloft. Range means distance covered. Wind changes the distance you can travel during the same battery time.~Use the correct model, battery, temperature and payload row. An advertised maximum under ideal conditions is a poor mission budget. Subtract a planned reserve, launch and landing time and transit in both directions before allocating time for images. The sample values below are fictional.",
  "No sensor:26 minutes minus 6 reserve and 8 transit leaves 12 minutes for mapping if launch and landing are included in transit.",
  "200 g:21 minutes minus the same 14 leaves 7 minutes. A ten-minute survey no longer fits.",
  "400 g:15 minutes minus 14 leaves one minute. Split the work or reduce payload.",
  "With 21 minutes total, 5 reserved and 10 in transit, how much remains?",
  "6 minutes",
  "11 minutes",
  "Subtract both the reserve and the travel budget.",
  "If 14 minutes are committed out of 26, what remains?",
  "12 minutes",
  "14 minutes",
  "Subtract committed time before budgeting the survey."
 ],
 [
  "Where weight sits",
  "2",
  "Balance a ruler on a pencil. Moving a small weight toward the end can tip the ruler even though the total weight stays constant. A reference point called the datum lets you measure each distance, or arm. Weight times arm is a moment. Add moments and divide by total weight to locate the center of gravity (CG).~Use consistent units and signed arms. An off-center sensor forces some motors to work harder. A forward CG can require more nose-up control on a fixed wing. An aft CG can reduce stability. Check the approved envelope and secure the load so the balance cannot shift.",
  "Body:A 4 lb airframe centered 5 inches from the datum contributes 20 lb-in.",
  "Camera:A 1 lb camera at 10 inches adds 10 lb-in. Total moment 30 divided by 5 lb gives 6 inches.",
  "Move it:Shift the camera to 5 inches. Now 25 divided by 5 gives 5 inches. Same weight, different balance.",
  "Double the arm at the same weight. What happens to that item’s moment?",
  "It doubles",
  "It stays constant",
  "Moment is the product of arm and weight.",
  "A 2 lb sensor sits 3 inches from the datum. Find its moment.",
  "6 lb-in",
  "5 lb-in",
  "Multiply weight by arm."
 ],
 [
  "Turns, loads and stalls",
  "3 4",
  "In straight level fixed-wing flight, lift balances weight and thrust balances drag. Roll tilts the wings, pitch moves the nose up or down and yaw swings it left or right. Banking tilts lift sideways. Holding altitude requires a larger total lift so the vertical part still balances weight.~Angle of attack is the angle between the wing chord and approaching airflow. Exceed the critical angle and airflow separates, sharply reducing lift. In a coordinated level turn load factor equals one divided by cosine of bank. Stall speed scales with the square root of load factor. Use this model for a fixed wing, not as a quadcopter speed limit.",
  "Wings level:At 1 g a 4 lb airplane needs 4 lb of lift. Suppose it stalls at 20 knots.",
  "45° bank:At about 1.41 g lift must reach 5.66 lb. Stall speed rises to about 24 knots.",
  "60° bank:At 2 g lift reaches 8 lb. Multiply 20 by √2 to obtain about 28 knots, not 40.",
  "At 60° in a coordinated level turn, how much lift does a 6 lb aircraft require?",
  "12 lb",
  "6 lb",
  "The load factor is two because only half the tilted lift acts vertically.",
  "What directly causes an aerodynamic stall?",
  "Exceeding critical angle of attack",
  "Crossing a universal minimum groundspeed",
  "The wing responds to relative airflow."
 ],
 [
  "Wind and the trip home",
  "5",
  "Airspeed measures movement through air. Groundspeed measures movement across the map. A tailwind can hide how long the return will take. For a direct headwind subtract wind from airspeed. A crosswind also needs a heading correction and reduces the speed available along the route.~For a classroom example use a 600-foot leg, constant airspeed of 30 feet per second and a wind along the route. Divide distance by groundspeed to find seconds. Keep visual contact and plan a reserve. If the headwind reaches airspeed there is no forward progress into wind.",
  "Calm:600 ÷ 30 gives 20 seconds each way, 40 seconds total.",
  "10 ft/s wind:Out with the wind takes 600 ÷ 40 = 15 seconds. Back takes 600 ÷ 20 = 30 seconds. Total 45.",
  "20 ft/s wind:Out takes 12 seconds. Back takes 60. Total 72 seconds, nearly double the calm case.",
  "At 30 ft/s airspeed into 25 ft/s wind, how long for 600 ft?",
  "120 seconds",
  "20 seconds",
  "Only 5 feet per second remain over the ground. Divide 600 by 5.",
  "Flying at 30 ft/s with a 10 ft/s tailwind gives what groundspeed?",
  "40 ft/s",
  "20 ft/s",
  "Wind adds to speed on the outbound leg here."
 ],
 [
  "Who controls the flight?",
  "0 1 2 3 20",
  "Name the remote pilot in command (PIC) before launch. The person manipulating the controls might be a student. The PIC remains responsible and must be able to take direct control immediately when supervising. A visual observer (VO) helps detect traffic and hazards. Practice a control transfer with a clear offer, acceptance and confirmation.~Visual line of sight (VLOS) means enough unaided vision, with corrective lenses permitted, to know position, attitude, altitude, direction and hazards. A screen, first-person goggles or a relay of observers cannot substitute for the required capability. Arrange the crew so everyone required can see the aircraft.",
  "Assign:Lee is PIC, Sam flies under direct supervision, Jo scans the southern approach. Agree on an immediate takeover method.",
  "Call:Jo calls “Helicopter south, low, moving north.” Lee acknowledges, takes control and clears the route.",
  "Reset:A tree will block the next leg. Land and reposition before the aircraft disappears.",
  "Can an observer beyond a hill replace the PIC’s required ability to see the aircraft?",
  "No",
  "Yes",
  "The observer supplements the crew’s scan. Terrain cannot block the required visual capability.",
  "Who retains final responsibility when a student manipulates the controls?",
  "Remote PIC",
  "Camera operator",
  "Supervision does not transfer command."
 ],
 [
  "The operating envelope",
  "4 5 6 7 8",
  "Start with the ground directly beneath the aircraft. A controller that shows height above takeoff can mislead you over a drop. A flight 300 feet above a cliff launch point becomes 500 feet AGL if the ground drops 200 feet. Descend before crossing or change course.~Apply every limit together. The structure provision allows height within a 400-foot horizontal radius of a structure up to 400 feet above its immediate uppermost limit. A lower airspace approval still governs. Measure flight visibility from the control station. A distant weather report alone cannot establish it.",
  "Tower:A 180-foot tower on level ground gives a theoretical 580-foot ceiling within the radius, before other limits.",
  "Cloud:With a cloud directly above at 800 AGL, the 500-foot gap lowers the ceiling to 300 AGL. Also maintain lateral separation.",
  "Approval:An authorization limits you to 150 AGL. Use that lower limit and yield if traffic approaches.",
  "Which limit governs with a 150-foot approval and a 300-foot cloud-based limit?",
  "150 feet",
  "300 feet",
  "All applicable limits must be met together.",
  "Which cloud clearance is horizontal?",
  "2,000 ft",
  "500 ft",
  "500 feet is the minimum distance below."
 ],
 [
  "Briefing and emergencies",
  "9 10 11",
  "Walk the site. Identify wires, birds, people, alternate landing spots and the route an automatic return would take. Check control links, available power, GPS position, home point, payload security and crew communications. Verify airspace, weather and any applicable local launch restrictions. Brief everyone directly involved on hazards, roles and contingency calls.~Know the difference between a weak command link and unreliable position data. An automatic return may climb into an obstacle or rely on navigation that has failed. Consult the model manual before arming. Set a turn-back point and a safe early landing option.",
  "Weak signal:Stop extending range. While control remains, return or land using the planned safe route.",
  "Link lost:Track the aircraft visually, clear the expected recovery area and follow the model’s lost-link procedure.",
  "Immediate threat:Protect people first. Deviate from a rule only as necessary for an in-flight emergency. Document the decision.",
  "Is automatic return always safe beneath a bridge?",
  "No, it may climb into the deck",
  "Yes, GPS guarantees clearance",
  "Check the programmed initial climb and all obstacles along the route.",
  "When should you verify lost-link behavior?",
  "Before launch",
  "After the first disconnect",
  "The programmed behavior determines your safe route."
 ],
 [
  "Hardware and maintenance",
  "12 13",
  "The battery feeds a power distribution system. Electronic speed controllers vary motor speed to adjust thrust. A cracked propeller can produce vibration, upset sensors and fail under load. Inspect hubs, arms, fasteners, antennas and wires with power isolated. Use manufacturer instructions for service intervals, compatible replacements and post-repair checks.~A damaged lithium pack may heat rapidly and ignite. Stop using swollen or damaged packs. Follow manufacturer and local safety guidance for isolation and disposal. Keep people away from smoke or fire and contact emergency services. Carry only secure permitted loads. Part 107 prohibits hazardous material carriage and hazardous drops.",
  "Before:Compare each blade with a sound blade. A nick or crack warrants grounding and inspection.",
  "After:Log hard landings, unusual heat and error messages with flight hours and battery identification.",
  "Release:Correct defects, confirm attachment and controls, then conduct appropriate checks in a clear area before returning to service.",
  "Should a cracked blade be cleared because the motor starts normally?",
  "No",
  "Yes",
  "An unloaded motor test cannot demonstrate structural integrity under flight loads.",
  "What should you do with a swollen battery?",
  "Remove it from service",
  "Test it on a short flight",
  "Swelling indicates possible internal damage."
 ],
 [
  "Pilot fitness and judgment",
  "14 15",
  "Run IMSAFE aloud. Check illness, medication, stress, alcohol, fatigue and emotion. Do not serve while impaired. The alcohol rules include eight hours after drinking, a blood alcohol concentration below 0.04 percent and freedom from influence. Time alone never proves fitness. A medication can degrade reactions even if legally available.~Use crew resource management to invite concerns and share workload. For PAVE, consider pilot, aircraft, environment and external pressures. A grant deadline is external pressure. Recognize resignation, impulsivity, invulnerability, showing off and resistance to rules. Replace each with a deliberate action.",
  "Pressure:“We promised this photo today.” Name the pressure and offer a ground photograph.",
  "Impulse:“Just launch before the rain.” Pause and compare conditions to the team’s stop criteria.",
  "Resignation:“Nothing I can do.” Identify a safe action such as landing early or cancelling.",
  "Which PAVE element covers a client demanding immediate launch?",
  "External pressures",
  "Aircraft",
  "The deadline affects judgment independently of aircraft condition.",
  "Can a pilot fly while impaired ten hours after drinking?",
  "No",
  "Yes",
  "The time rule alone is insufficient."
 ],
 [
  "Listening at an airport",
  "16 17 18",
  "A runway is named for the direction you face using it. Runway 09 points roughly east, so aircraft on final approach arrive from the west. The opposite end is 27. Parallel runways add left, center or right. A standard pattern uses left turns unless otherwise indicated. Follow departure, crosswind, downwind, base and final in order.~Listen for the airport, aircraft identification, position and intentions. A common traffic advisory frequency helps pilots coordinate. Routine Part 107 operations do not require transmitting. Silence does not mean empty airspace. Avoid interfering with airport, heliport and seaplane operations. Red signs with white text indicate mandatory instructions, black with yellow identifies location and yellow with black gives directions.",
  "Downwind 27:Traffic flies east, parallel to the runway. In a left pattern it is south of the runway.",
  "Left base 27:Traffic turns north toward the extended runway centerline east of the airport.",
  "Final 27:Traffic turns west to land. Keep clear of the eastern approach and expect go-arounds.",
  "Where is an airplane on short final for runway 09 relative to the runway?",
  "West of the threshold",
  "East of the threshold",
  "The landing direction is east, so the airplane approaches from the west.",
  "What heading does runway 18 approximate?",
  "180° magnetic",
  "018° magnetic",
  "Multiply the runway number by ten."
 ],
 [
  "Seeing and avoiding at night",
  "19",
  "In dim light, rods away from the center of your retina become especially useful. Allow roughly 30 minutes for dark adaptation and protect it from bright screens. Scan in small overlapping sectors with brief pauses. Look slightly to the side of a faint target. A fixed point of light may seem to drift when stared at, an illusion called autokinesis.~A line of shoreline lights can imitate a horizon. Featureless water removes distance cues. An approaching aircraft can remain at the same bearing while growing larger. Use reliable references, coordinate with your observer and keep a clear landing area. Lights visible at long range do not establish that you can judge attitude and direction.",
  "Before sunset:Walk the route, locate wires and choose illuminated landing references without glare.",
  "After dark:Dim the display and compare the aircraft with several fixed landmarks. Cross-check apparent motion.",
  "Uncertain orientation:Stop the mission and recover safely while control and visual references remain.",
  "Does seeing a blinking light alone establish VLOS?",
  "No",
  "Yes",
  "You also need to assess position, attitude, direction and nearby hazards.",
  "What can reduce a false impression that a fixed light is moving?",
  "Scan and compare landmarks",
  "Stare longer at that light",
  "Autokinesis is associated with prolonged fixation."
 ]
];
const groups=names.map((_,i)=>courseRows.slice(i*5,i===4?27:i*5+5));
const gallery={5:['plains'],6:['norfolk'],7:['plains'],8:[4,5,7],9:['norfolk'],11:[10],18:[14,15],24:[20],25:[16]};
const captions=['','','Compare the surface cores and elevated shelves.','Find the P designation inside the prohibited area.','Trace the R boundary around restricted airspace.','Warning area offshore.','Military operations area and its identification.','An alert area flags unusual aerial activity.','Follow a military training route across the sectional.','Match weather descriptors with precipitation codes.','Compare sky cover in eighths.','Look for disturbed airflow downwind of the peaks.','Follow the changing air currents as a thunderstorm matures.','A tilted lift vector has a smaller vertical component.','Read upward from bank angle to find load factor.','Compare stall speeds as load increases.','Practice speaking a registration letter by letter.','','Break the sky into overlapping scan areas.','Follow the risk management cycle.','Compare the five hazardous attitudes.'];
function photos(k,id){return (gallery[k]||[]).map((f,i)=>{
 const chart=typeof f==='string',src=(chart?f:'art/f'+f)+'.webp',caption=chart?(f==='norfolk'?'Norfolk · trace the magenta Class C shelves.':'Locate airport symbols and compare obstacle elevations on the plains chart.'):captions[f];
 return '<figure><a target="_blank" rel="noopener" href="'+src+'"><img loading="lazy" src="'+src+'" alt="'+caption+'"></a><figcaption>Figure '+id+String.fromCharCode(97+i)+' · '+caption+' Open image to enlarge. '+ref(chart?9:10)+'</figcaption></figure>'
}).join('')}
function diagram(k,n){
 const bar=(labels,values,unit)=>labels.map((v,i)=>'<text x="12" y="'+(30+i*42)+'">'+v+'</text><rect x="132" y="'+(16+i*42)+'" width="'+(175*values[i]/Math.max(...values))+'" height="17" rx="4" fill="'+(i===n?'#ffc560':'#62cec6')+'"/><text x="316" y="'+(30+i*42)+'">'+values[i]+unit+'</text>').join('');
 const bars={0:[['Drone','Camera','Combined'],[52,3,55],' lb'],2:[['Aircraft','Guards','Combined'],[.52,.05,.57],' lb'],4:[['Fence','Threshold','Window'],[480,500,501],' USD'],6:[['Ground','Low','High'],[950,1150,1250],' ft'],11:[['Scattered','Broken','Overcast'],[800,1800,3500],' ft'],16:[['0 g','200 g','400 g'],[12,7,1],' min'],17:[['Body','Added','Moved'],[5,6,5],' in'],18:[['Level','45°','60°'],[4,5.66,8],' lb'],19:[['Calm','10 ft/s','20 ft/s'],[40,45,72],' s'],21:[['Structure','Cloud','Approval'],[580,300,150],' ft']};
 let d=bars[k]?bar(...bars[k]):'';
 if(k===25)d='<path d="M108 43H290" stroke="#8196a1" stroke-width="28"/><text x="115" y="48">09</text><text x="257" y="48">27</text><path d="M60 108H362V43H300" stroke="#ffcd71" stroke-width="4" fill="none"/><text x="90" y="100">Downwind →</text><text x="300" y="86">Base ↑</text><text x="290" y="30">← Final</text><circle cx="'+[220,362,320][n]+'" cy="'+[108,72,43][n]+'" r="7" fill="white"/>';
 if(k===15)d=[0,1,2].map(i=>'<g transform="translate('+(i*130+12)+' 12)">'+Array.from({length:24-i*7},(_,j)=>'<circle cx="'+(9+j%6*16)+'" cy="'+(10+Math.floor(j/6)*16)+'" r="4" fill="'+(i===n?'#ffd17c':'#7fddd6')+'"/>').join('')+'<text x="0" y="96">'+['Cool','Hot','Hot + high'][i]+'</text></g>').join('');
 if(!d)d=extraDiagram(k,n);if(!d)return '';
 return '<svg viewBox="0 0 400 135" aria-hidden="true" style="font:15px system-ui;background:#103844;border-radius:12px;width:100%" fill="white">'+d+'</svg><div class="note">Zirzow Lab · '+courseRows[k][0]+({16:' · Survey time remaining',17:' · Center of gravity from datum',18:' · Required lift',19:' · Round-trip time',25:' · North up'}[k]||'')+'</div>'
}
const ready=u=>u===0||state.passed.includes(u-1)||state.passed.includes(u),done=(u,i)=>state.passed.includes(u)||state.drills['read'+u+'.'+i];
function lesson(){
 const u=unit,group=groups[u],num=u+1,base='lesson-'+u+'-',req=location.hash.split('-')[2],first=group.findIndex((_,j)=>!done(u,j)),max=first<0?group.length:first,
 i=Math.min(max,req==='quiz'?group.length:req&&+req>=1?Math.floor(+req)-1:req?0:state.passed.includes(u)?0:max),quiz=i===group.length,k=u*5+i,r=group[i],id=num+'.'+(i+1),next=base+(i+1===group.length?'quiz':i+2);
 const jump=(j,t)=>'<a '+(j<=max?'href="#'+base+(j===group.length?'quiz':j+1)+'"':'aria-disabled="true"')+(i===j?' aria-current="step"':'')+'>'+t+'</a>';
 const side='<aside><details id="outline" '+(innerWidth>800?'open':'')+'><summary>Course navigation</summary><a href="/learn/courses/">All courses</a><a href="#study">Part 107 overview</a>'+names.map((name,j)=>'<a href="#lesson-'+j+'"><b>0'+(j+1)+' · '+name+'</b> '+(state.passed.includes(j)?'✓':ready(j)?'':'🔒')+'</a>'+(u===j&&ready(u)?group.map((s,l)=>jump(l,num+'.'+(l+1)+' '+s[0])).join('')+jump(group.length,'Chapter quiz'):'')).join('')+'</details></aside>';
 const title='<header class="sky">'+tag('Part 107 · Chapter 0'+num)+'<h1>'+names[u]+'</h1></header>';
 if(!ready(u)){screen.innerHTML=title+box('Complete the preceding chapter quiz with 80% to unlock this chapter. '+link('lesson-'+names.findIndex((_,j)=>!state.passed.includes(j)),'Continue studying'));return}
 const memo=(key,label)=>'<label>'+label+'<textarea rows="4" data-memo="'+key+'"></textarea></label>';
 const tools='<div class="row"><button id="sheet">Optional worksheet</button><button id="notetab" aria-label="Section notes">✎ Notes</button></div><dialog id="journal"><form method="dialog"><button>Close</button></form><h2></h2><p>Autosaved in this browser on this device.</p><div></div></dialog>';
 const caseStudy=cases[u],extra=extensions[u];
 const content=quiz?'<h2>Chapter '+num+' quiz</h2><p>Score at least 80% to continue. You can review and retry.</p><form id="gradeLesson">'+group.map((s,j)=>'<fieldset><legend>'+(j+1)+'. '+s[6]+'</legend>'+shuffle([7,8]).map(x=>'<label><input required type="radio" name="q'+j+'" value="'+x+'"> '+s[x]+'</label>').join('')+'<div></div></fieldset>').join('')+'<button>Grade quiz</button></form><div id="score" role="status"></div>':
 '<article data-reading-now>'+(i===0?'<div class="why"><h2>Big picture · Why we care</h2><strong>'+intro[u][0]+'</strong><p>'+intro[u][1]+'</p>'+intro[u][2]+'</div>':'')+
 '<h2><small>'+id+'</small> '+r[0]+'</h2><details><summary>'+paths[k][0]+' · '+goals[k]+' · ACS</summary><p>Use this code to review <strong>'+goals[k].toLowerCase()+'</strong> in the FAA standards. After studying the figures, explain how this topic would change your next flight decision.</p>'+explainACS()+'<a href="#sources">Browse lesson codes and resources →</a></details><p>'+r[2].split('~')[0]+'</p>'+photos(k,id)+'<p>'+r[2].split('~')[1]+'</p>'+
 r[1].split(' ').map(a=>'<h3>'+bank[u][a][0]+'</h3><p>'+bank[u][a][1]+'</p>').join('')+
 (deepen[k]?'<h3>'+deepen[k][0]+'</h3><p>'+deepen[k][1]+'</p>':'')+(i===group.length-1?'<h3>'+extra[0]+'</h3><p>'+extra[1]+'</p><p>'+extra[2]+'</p>':'')+bookCard(k)+airplaneLesson(k)+'</article>'+lessonRules(k)+
 '<section class="why">'+tag('Worked example · Select each step')+'<div id="plot"></div><div class="row">'+r.slice(3,6).map((t,j)=>'<button data-scene="'+j+'">'+t.split(':')[0]+'</button>').join('')+'</div><div id="outcome" role="status"></div></section>'+
 (u===1?link('charts','Explore the charts'):u===2?link('wx','Practice decoding'):'')+
 (i===group.length-1?'<details><summary>Field decision · '+caseStudy[0]+'</summary><p>'+caseStudy[1]+'</p>'+caseStudy[2]+'</details>':'')+
 '<section class="why">'+tag('Check your understanding')+'<h3>'+r[10]+'</h3>'+shuffle([11,12]).map(x=>'<button class="opt" data-pick="'+x+'">'+r[x]+'</button>').join('')+'<p role="status" id="why"></p><div id="forward" '+(done(u,i)?'':'hidden')+'>'+link(next,i+1===group.length?'Chapter quiz →':'Next section →')+'</div></section>';
 screen.innerHTML=title+'<div class="school">'+side+'<div class="box reading">'+tag('Chapter '+num+' · '+max+' of '+group.length+' sections complete')+'<progress aria-label="Chapter progress" value="'+max+'" max="'+group.length+'"></progress><nav class="steps">'+group.map((_,j)=>jump(j,num+'.'+(j+1))).join('')+jump(group.length,'Quiz')+'</nav>'+tools+'<details><summary>Learning goals & official resources</summary><p>Explain each decision in your own words and apply it to a new flight.</p>'+group.map(s=>'<div>• '+s[10]+'</div>').join('')+[1,...sourceGroups[u],...(u===0?[0,15]:[])].map(ref).join('')+'</details>'+content+'</div></div>';
 const journal=$('journal');
 function write(sheet){
 journal.querySelector('h2').textContent=sheet?'Chapter '+num+' worksheet':'Notes · '+(quiz?'Quiz '+num:id);
 journal.querySelector('div').innerHTML=sheet?group.map((s,j)=>memo('sheet'+u+'.'+j,s[10]+' Explain your reasoning.')).join(''):memo('notes'+u+'.'+i,'What would you check before flying?');
 journal.querySelectorAll('textarea').forEach(t=>{const key=t.dataset.memo;t.value=state.drills[key]||'';t.oninput=()=>{state.drills[key]=t.value;save()}});journal.showModal()
 }
 $('sheet').onclick=()=>write(true);$('notetab').onclick=()=>write(false);
 if(quiz){
 $('gradeLesson').onsubmit=e=>{
 e.preventDefault();const f=e.target,fd=new FormData(f);let correct=0;
 group.forEach((s,j)=>{let ok=fd.get('q'+j)==='7';correct+=+ok;f.querySelectorAll('fieldset div')[j].innerHTML=(ok?'✓ Correct. ':'Review '+jump(j,num+'.'+(j+1))+'. ')+s[9]});
 const pass=correct/group.length>=.8;
 if(pass){if(!state.passed.includes(u))state.passed.push(u);save();const a=screen.querySelector('aside a[href="#lesson-'+num+'"]');if(a)a.innerHTML=a.innerHTML.replace('🔒','')}
 $('score').innerHTML='<h3>'+correct+' / '+group.length+' · '+Math.round(100*correct/group.length)+'%</h3>'+(pass?link(u===4?'exam':'lesson-'+num,u===4?'Practice exams →':'Next chapter →'):'Review the explanations above and try again.');
 $('score').scrollIntoView({block:'center'})
 };return}
 function scene(n){
 $('plot').innerHTML=diagram(k,n);$('outcome').textContent=r[3+n].slice(r[3+n].indexOf(':')+1);
 screen.querySelectorAll('[data-scene]').forEach((b,j)=>{b.setAttribute('aria-pressed',j===n);b.onclick=()=>scene(j)})
 }scene(0);
 screen.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{
 let ok=b.dataset.pick==='11';$('why').textContent=(ok?'Correct. ':'Try again. ')+r[13];
 if(ok&&!done(u,i)){state.drills['read'+u+'.'+i]=true;save();$('forward').hidden=false;
 screen.querySelector('progress').value=i+1;screen.querySelector('.reading .eyebrow').textContent='Chapter '+num+' · '+(i+1)+' of '+group.length+' sections complete';
 for(const nav of screen.querySelectorAll('#outline,.steps')){const a=nav.querySelector('[aria-disabled]');if(a){a.href='#'+next;a.removeAttribute('aria-disabled')}}}
 })
}
function check(i,x,b){
 const area=b.parentElement,ok=x===1;
 area.querySelectorAll('button').forEach(n=>n.classList.toggle('chosen',n===b));
 area.lastElementChild.innerHTML=tip('<strong>'+(ok?'Correct. ':'Try again. ')+'</strong>'+checks[i][4]);
 if(!ok)return;
 if(page==='lesson'){cleared.add(i);if(cleared.size===3){if(!state.passed.includes(unit))state.passed.push(unit);save();$('done').innerHTML=tip('✓ Unit complete. Your progress is saved.')}}
 else{state.drills[page+(page==='charts'?place:wx)]=true;save();$('skill').textContent=skillCount()}
}
function skillCount(){return Object.keys(state.drills).filter(k=>k.startsWith(page)).length+' / '+(page==='charts'?8:5)+' solved'}
function mapHTML(i){
 position=i;const f=spots[i][0];
 return '<div class="row spread"><strong>FAA Figure '+(f?24:20)+' · '+(f?'North Texas':'Norfolk')+'</strong><small>2018 · Study only · Never navigate with this chart</small></div><div class="map" id="viewport" tabindex="0" aria-label="Scrollable historical chart. Use arrow keys or drag to pan."><div class="sheet" id="sheet"><img id="sectional" alt="FAA sectional chart excerpt, '+(f?'Greenville and Sulphur Springs':'Norfolk and the Virginia coast')+'. Focus on '+spots[i][3]+'." src="'+(f?'plains':'norfolk')+'.webp"><span class="pin"></span></div></div>'+row(btn('−','minus')+btn('+','plus')+btn('Center target','focus')+btn('Fit chart','fit'))+note('Drag to pan. Use + or − to zoom. The orange ring is a study marker. Red numbered circles are printed in the original.') 
}
function sizeMap(scale,focus){
 const v=$('viewport'),sheet=$('sheet'),[f,x,y]=spots[position],w=f?1920:1440,h=f?1440:1920;
 if(!v)return;
 const cx=focus?x:(v.scrollLeft+v.clientWidth/2)/zoom,cy=focus?y:(v.scrollTop+v.clientHeight/2)/zoom;
 zoom=Math.max(Math.min(v.clientWidth/w,v.clientHeight/h),Math.min(4,scale));
 sheet.style.width=w*zoom+'px';sheet.style.height=h*zoom+'px';
 const pin=sheet.lastElementChild;pin.style.left=x*zoom+'px';pin.style.top=y*zoom+'px';
 v.scrollLeft=cx*zoom-v.clientWidth/2;v.scrollTop=cy*zoom-v.clientHeight/2
}
function initMap(){
 const v=$('viewport');sizeMap(1.25,true);let drag;
 v.querySelector('img').draggable=false;v.style.cursor='grab';
 v.onpointerdown=e=>{if(e.pointerType==='mouse'){drag=[e.clientX,e.clientY,v.scrollLeft,v.scrollTop];v.setPointerCapture(e.pointerId)}};
 v.onpointermove=e=>{if(drag){v.scrollLeft=drag[2]+drag[0]-e.clientX;v.scrollTop=drag[3]+drag[1]-e.clientY}};
 v.onlostpointercapture=v.onpointerup=()=>drag=null
}
function charts(){
 checks=[spots[place].slice(4)];
 screen.innerHTML=heading('Sectional chart lab','Find the circled feature and use the printed symbols to answer. Select a target to move between two FAA chart excerpts.')+bookLink(5)+bookLink(6)+
 box('<div class="row spread"><label>Chart target <select id="spot">'+spots.map((r,i)=>'<option value="'+i+'" '+(i===place?'selected':'')+'>'+ (i+1)+' · '+r[3]+'</option>').join('')+'</select></label><strong id="skill">'+skillCount()+'</strong></div>'+mapHTML(place)+quizHTML(checks[0])+row(btn('Next target →','target','primary'))+
 '<details><summary>Chart key and image credits</summary><p>Solid blue outlines Class B, solid magenta outlines Class C, dashed blue identifies Class D and dashed magenta indicates Class E starting at the surface. Read ceilings above floors in hundreds of feet MSL. For obstacles, parentheses mark height AGL.</p><p>FAA Flight Standards Service, 2018 testing supplement. Figures 20 and 24 were cropped for study and Figure 24 rotated upright. The course banner uses a detail of Figure 20.</p>'+ref(9)+ref(8)+'</details>');
 $('spot').onchange=e=>{place=+e.target.value;charts()};initMap()
}
function decode(){
 const r=weather[wx],parts=r[1].split(';').map(v=>v.split('|'));checks=[r.slice(2)];
 screen.innerHTML=heading('Weather decoder','Select any code group to reveal its meaning. These are fictional training reports, never current observations or forecasts.')+bookLink(weather[wx][1].startsWith('TAF')?12:10)+
 box('<div class="row spread"><select id="report" aria-label="Weather exercise">'+weather.map((a,i)=>'<option value="'+i+'" '+(wx===i?'selected':'')+'>'+a[0]+'</option>').join('')+'</select><strong id="skill">'+skillCount()+'</strong></div>'+row(parts.map((e,i)=>btn(e[0],'token:'+i,'token')).join(''))+
 '<div class="tip" id="meaning" aria-live="polite">Choose a token above, or reveal the full translation.</div>'+btn('Translate all','translate')+'<hr>'+quizHTML(checks[0])+row(btn('Next report →','weather','primary'))+ref(11));
 $('report').onchange=e=>{wx=+e.target.value;decode()}
}
function chooseDeck(){
 deck=shuffle(flat.map((_,i)=>i).filter(i=>filter==='all'||(filter==='review'?!state.known.includes(i):byGroup(i)===+filter)));ci=0;face=false;cards()
}
function cards(){
 const id=deck[ci],v=flat[id];
 screen.innerHTML=heading('Flashcards','Recall the rule or explain the concept aloud before turning the card over.')+
 box('<div class="row spread"><select aria-label="Choose flashcard deck" id="filter">'+[['all','All topics'],['review','Still learning'],...names.map((n,i)=>[String(i),n])].map(([k,n])=>'<option value="'+k+'" '+(filter===k?'selected':'')+'>'+n+'</option>').join('')+'</select><strong>'+state.known.length+' / 60 known</strong></div>'+
 (v?tag(names[byGroup(id)]+' · '+(ci+1)+' / '+deck.length)+(state.known.includes(id)?'<p>✓ Known</p>':'')+btn('<span>'+(face?v[0]:'Tap to reveal')+'</span>'+(face?v[1]:v[0]),'flip','flash')+row(btn('← Previous','prev')+btn('Still learning','learn')+btn('I know this','know','primary')+btn('Next →','next')+btn('Shuffle','mix'))+(face?cardBook(id):''):'<p>All caught up. Select all topics to review again.</p>'));
 $('filter').onchange=e=>{filter=e.target.value;chooseDeck()}
}
function formatTime(a){const s=Math.max(0,Math.ceil((a.end-Date.now())/1000));return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,'0')).join(':')}
function exam(){
 if(state.active){question();return}
 if(review){results();return}
 screen.innerHTML=heading('Practice exams','Two original UAG-style forms. Each draws on all five FAA knowledge areas. These are independent Zirzow Lab questions. Use the FAA standards for the full syllabus.')+
 tip('<b>60 questions · 120 minutes · 42 correct to pass</b><br>Choose one response per question. Flag questions for review. Your timer keeps running if you leave. Unanswered questions count as incorrect. Answers and explanations appear after submission.')+
 '<div class="grid">'+['A','B'].map((v,i)=>box(tag('Form '+v)+'<h3>'+(i?'Application and decisions':'Core knowledge')+'</h3><p>12 regulations · 12 airspace · 9 weather · 6 performance · 21 operations</p>'+btn('Start exam '+v,'start:'+i,'primary'))).join('')+'</div><br><h3>Recent attempts</h3>'+
 (state.history.length?state.history.map((h,i)=>box('<strong>Form '+(h.form?'B':'A')+' · '+h.score+'/60 · '+Math.round(h.score/60*100)+'%</strong>'+note(new Date(h.date).toLocaleString())+btn('Review answers','review:'+i))).join(''):note('Your last 10 completed attempts will appear here.'))+ref(1)+ref(2)
}
function start(form){
 if(state.active)return;
 state.active={form,end:Date.now()+7200000,ids:shuffle(flat.map((_,i)=>i)),choices:flat.map(()=>shuffle([0,1,2])),answers:{},flags:[],index:0};save();question()
}
function item(a,i){
 let r=flat[a.ids[i]],p=a.form?6:2,txt=r[p],spot=txt.match(/^@(\d+) /);
 return {q:txt.replace(/^@\d+ /,''),spot:spot?+spot[1]:null,options:r.slice(p+1,p+4),why:r[1],group:byGroup(a.ids[i])}
}
function question(){
 const a=state.active,i=a.index,r=item(a,i);
 screen.innerHTML=box('<div class="row spread"><strong>Form '+(a.form?'B':'A')+' · '+(i+1)+' / 60</strong><span class="clock" id="clock" role="timer">'+formatTime(a)+'</span></div><progress aria-label="Answered" max="60" value="'+Object.keys(a.answers).length+'"></progress><h3>'+r.q+'</h3>'+(r.spot!==null?mapHTML(r.spot):'')+
 a.choices[i].map((k,j)=>btn(String.fromCharCode(65+j)+'. '+r.options[k],'answer:'+k,'opt'+(a.answers[i]===k?' chosen':''))).join('')+
 row((i?btn('← Back','back'):'')+btn(a.flags.includes(i)?'⚑ Unflag':'Flag','flag')+btn(i===59?'Review & finish':'Next →',i===59?'finish':'forward','primary'))+
 '<details><summary>'+Object.keys(a.answers).length+' answered · '+a.flags.length+' flagged · Jump to question</summary>'+row(a.ids.map((_,j)=>btn(String(j+1),'jump:'+j,'jump'+(j in a.answers?' chosen':'')+(a.flags.includes(j)?' flag':''))).join(''))+note('Blue fill means answered. A gold underline means flagged.')+'</details>'+row(btn('Review & submit','finish'))+'<div id="submitArea"></div>');
 if(r.spot!==null)initMap();
 screen.querySelectorAll('.opt').forEach(b=>b.setAttribute('aria-pressed',b.classList.contains('chosen')))
}
function finish(){
 const a=state.active,left=60-Object.keys(a.answers).length;
 $('submitArea').innerHTML=tip('<b>'+left+' unanswered · '+a.flags.length+' flagged</b><p>Submitting ends your attempt. Blank answers receive no credit.</p>'+row(btn('Keep working','cancel')+btn('Submit exam','submit','primary')));
 $('submitArea').scrollIntoView({block:'nearest'})
}
function grade(expired=false){
 const a=state.active;if(!a)return;
 a.score=a.ids.filter((_,i)=>a.answers[i]===0).length;a.date=Date.now();a.expired=expired;state.history.unshift(a);state.history=state.history.slice(0,10);state.active=null;save();review=a;
 if(page==='exam'){results();topScreen()}
}
function results(){
 const a=review;
 screen.innerHTML=heading((a.score>=42?'Passed':'Keep studying')+' · '+a.score+' / 60',Math.round(a.score/60*100)+'% on practice form '+(a.form?'B':'A')+(a.expired?' · Time expired':'')+' · Practice only')+
 box(names.map((n,g)=>{const ids=a.ids.map((id,i)=>byGroup(id)===g?i:-1).filter(i=>i>=0);return '<div class="row spread"><a href="#lesson-'+g+'">'+n+'</a><b>'+ids.filter(i=>a.answers[i]===0).length+' / '+ids.length+'</b></div>'}).join('')+btn('Return to exams','return','primary'))+
 '<h3>Answer review</h3>'+a.ids.map((_,i)=>{let r=item(a,i);return '<details><summary>'+(a.answers[i]===0?'✓':'Review')+' · '+(i+1)+' · '+r.q+'</summary><p>Your response: '+(r.options[a.answers[i]]||'Unanswered')+'</p><strong>Correct: '+r.options[0]+'</strong><p>'+r.why+'</p>'+(r.spot!==null?'<a href="#charts-'+r.spot+'">Revisit this figure →</a>':'')+ref(sourceGroups[r.group][0])+cardBook(a.ids[i])+'</details>'}).join('')
}
function tick(){let a=state.active;if(!a)return;if(Date.now()>=a.end)grade(true);else if($('clock'))$('clock').textContent=formatTime(a)}
function topScreen(){screen.focus({preventScroll:true});screen.scrollIntoView({block:'start'})}
function dock(){const p=document.querySelector('[data-zirzow-reader]');if(p){$('listen').append(p);monitor.disconnect()}}
const monitor=new MutationObserver(dock);monitor.observe(document.body,{childList:true});dock();
function render(){screen.toggleAttribute("data-reading-now",!location.hash.startsWith("#lesson-"));
 let stop=document.querySelector('.zirzow-reader-stop');if(stop&&!stop.hidden)stop.click();
 let [id,idx]=location.hash.slice(1).split('-');page=Object.hasOwn(tabs,id)||id==='lesson'?id:'study';
 $('mast').hidden=page!=='study';$('tabs').innerHTML=Object.entries(tabs).map(([k,n])=>'<a href="#'+k+'" '+(k===(page==='lesson'?'study':page)?'aria-current="page"':'')+'>'+n+(k==='exam'&&state.active?' •':'')+'</a>').join('');
 unit=bank[+idx]?+idx:0;if(page==='charts'&&spots[+idx])place=+idx;
 $('listen').hidden=page==='exam';if(page!=='exam')review=null;
 ({study:showStudy,lesson,charts,wx:decode,cards:chooseDeck,exam,sources:()=>{screen.innerHTML=heading('Official study resources','These lessons introduce the five areas in FAA-S-ACS-10B. Use the current regulations and FAA updates for legal requirements. Older study guides and testing figures may show superseded procedures.')+box(farGuide())+acsIndex()+box(refs.map((_,i)=>ref(i)).join(''))+note('Chart imagery from the FAA’s 2018 FAA-CT-8080-2H, Figures 20 and 24. The exercises, explanations and simulated weather examples were written for Zirzow Lab.')}})[page]();
 if(location.hash){$('tabs').scrollIntoView();screen.focus({preventScroll:true})}
}
screen.addEventListener('click',e=>{
 const b=e.target.closest('button[data-act]');if(!b)return;
 const [a,v,y]=b.dataset.act.split(':'),i=+v,run=state.active;
 if(run&&Date.now()>=run.end){grade(true);return}
 if(a==='check')return check(i,+y,b);
 if(['minus','plus','focus','fit'].includes(a))return sizeMap(a==='focus'?1.25:a==='fit'?0:zoom*(a==='plus'?1.35:1/1.35),a==='focus');
 if(a==='target'){place=(place+1)%spots.length;charts();topScreen();return}
 if(a==='weather'){wx=(wx+1)%weather.length;decode();topScreen();return}
 if(a==='token'||a==='translate'){
 let lines=weather[wx][1].split(';');$('meaning').innerHTML=(a==='token'?[lines[i]]:lines).map(t=>{let [code,txt]=t.split('|');return '<div><b>'+code+'</b> · '+txt+'</div>'}).join('');
 screen.querySelectorAll('.token').forEach(t=>t.classList.toggle('chosen',b===t));return
 }
 if(page==='cards'){
 if(a==='mix')return chooseDeck();
 if(a==='flip')face=!face;
 else{
 let id=deck[ci];if(a==='know'&&!state.known.includes(id))state.known.push(id);if(a==='learn')state.known=state.known.filter(k=>k!==id);
 if(filter==='review'&&a==='know'){deck.splice(ci,1);if(ci>=deck.length)ci=0}else ci=(ci+(a==='prev'?-1:1)+deck.length)%deck.length;
 save();face=false
 }cards();screen.querySelector('.flash')?.focus({preventScroll:true});return
 }
 if(a==='start'){start(i);topScreen();return}
 if(a==='review'){review=state.history[i];results();topScreen();return}
 if(a==='return'){review=null;exam();topScreen();return}
 if(!run)return;
 if(a==='finish')return finish();
 if(a==='cancel'){$('submitArea').replaceChildren();return}
 if(a==='submit')return grade();
 if(a==='answer'){
 run.answers[run.index]=i;save();
 screen.querySelectorAll('.opt').forEach(n=>{n.classList.toggle('chosen',n===b);n.setAttribute('aria-pressed',n===b)});
 screen.querySelector('progress').value=Object.keys(run.answers).length;screen.querySelectorAll('.jump')[run.index].classList.add('chosen');
 screen.querySelector('summary').textContent=Object.keys(run.answers).length+' answered · '+run.flags.length+' flagged · Jump to question';$('submitArea').replaceChildren();return
 }
 if(a==='flag')run.flags=run.flags.includes(run.index)?run.flags.filter(n=>n!==run.index):[...run.flags,run.index];
 else run.index=a==='jump'?i:run.index+(a==='back'?-1:1);
 save();question();if(a!=='flag')topScreen()
});
window.addEventListener('storage',e=>{if(e.key===key&&e.newValue){try{Object.assign(state,JSON.parse(e.newValue));review=null;render()}catch{warn()}}});
window.addEventListener('hashchange',render);window.addEventListener('pageshow',tick);document.addEventListener('visibilitychange',tick);render();tick();setInterval(tick,1000)
})();