// Baltimore neighborhood suggestions for the "Neighborhood" boxes.
// People can still type anything; this just keeps spelling consistent.
// To add or fix a name, edit the list below (keep it in alphabetical order).
(function () {
  var NAMES = [
    "Abell", "Allendale", "Arcadia", "Arlington", "Armistead Gardens", "Ashburton",
    "Barclay", "Barre Circle", "Beechfield", "Belair-Edison", "Bellona-Gittings", "Belvedere", "Better Waverly",
    "Beverly Hills", "Biddle Street", "Bolton Hill", "Boyd-Booth", "Brewers Hill", "Bridgeview-Greenlawn",
    "Broadway East", "Brooklyn", "Burleith-Leighton", "Butcher's Hill",
    "Callaway-Garrison", "Cameron Village", "Canton", "Canton Industrial Area", "Carroll Park",
    "Carrollton Ridge", "Cedarcroft", "Cedonia", "Central Park Heights", "Charles North", "Charles Village",
    "Cheswolde", "Cherry Hill", "Chinquapin Park", "Coldspring",
    "Coldstream Homestead Montebello", "Coppin Heights", "Cross Country",
    "Cross Keys", "Curtis Bay",
    "Darley Park", "Dickeyville", "Dolfield", "Dorchester", "Downtown", "Downtown West", "Druid Heights",
    "Druid Hill Park", "Dunbar-Broadway",
    "East Arlington", "East Baltimore Midway", "Eastwood", "Ednor Gardens-Lakeside", "Edgewood",
    "Edmondson Village", "Ellwood Park", "Evergreen", "Evesham Park",
    "Fairfield", "Fallstaff", "Federal Hill", "Fells Point", "Forest Park", "Fort McHenry", "Frankford",
    "Franklin Square", "Franklintown", "Fulton",
    "Garwyn Oaks", "Gay Street", "Glen", "Glen Oaks", "Glenham-Belhar", "Govans", "Greektown",
    "Greenmount West", "Greenspring", "Grove Park", "Guilford", "Gwynns Falls",
    "Hamilton", "Hamilton Hills", "Hampden", "Hanlon-Longwood", "Harbor East", "Harlem Park", "Harwood",
    "Hawkins Point", "Heritage Crossing", "Hidden Waters", "Highlandtown", "Highlandtown East", "Hillen",
    "Hoes Heights", "Holabird Industrial Park", "Hollins Market", "Homeland", "Hopkins Bayview", "Howard Park",
    "Hunting Ridge",
    "Idlewood", "Inner Harbor", "Irvington",
    "Johns Hopkins Homewood", "Johnston Square", "Jonestown",
    "Keswick", "Kenilworth Park",
    "Lake Evesham", "Lake Walker", "Lakeland", "Langston Hughes", "Lauraville", "Levindale", "Liberty Square",
    "Little Italy", "Loch Raven", "Locust Point", "Locust Point Industrial Area", "Lower Herring Run",
    "Madison Park", "Madison-Eastend", "Mayfield", "McElderry Park", "Medfield", "Mid-Govans",
    "Mid-Town Belvedere", "Midtown-Edmondson", "Millhill", "Mondawmin", "Montebello", "Moravia-Walther",
    "Morgan Park", "Morgan State University", "Morrell Park", "Mosher", "Mount Clare", "Mount Holly",
    "Mount Vernon", "Mount Washington", "Mount Winans", "Mt. Pleasant Park",
    "New Northwood", "New Southwest/Mount Clare", "North Harford Road", "North Roland Park/Poplar Hill",
    "Northwest Community Action",
    "Oaklee", "Old Goucher", "Oldtown", "Oliver", "Orangeville", "Orchard Ridge", "Original Northwood",
    "Otterbein",     "Panway/Braddish Avenue", "Park Circle", "Parklane", "Parkside", "Parkview/Woodbrook", "Patterson Park",
    "Patterson Place", "Penn North", "Penn-Fallsway", "Penrose/Fayette Street Outreach", "Perkins Homes",
    "Perring Loch", "Pen Lucy", "Pigtown", "Pimlico Good Neighbors", "Poppleton", "Port Covington",
    "Radnor-Winston", "Ramblewood", "Reisterstown Station", "Remington", "Reservoir Hill", "Richnor Springs",
    "Ridgely's Delight", "Riverside", "Rognel Heights", "Roland Park", "Rosebank", "Rosemont",
    "Rosemont East", 
    "Sabina-Mattfeldt", "Saint Agnes", "Saint Helena", "Saint Josephs", "Saint Paul", "Sandtown-Winchester",
    "Seton Business Park", "Seton Hill", "Sharp-Leadenhall", "Shipley Hill", "South Baltimore", "South Clifton Park",
    "Southern Park Heights", "Spring Garden Industrial Area", "Stadium Area", "Station North", "Stonewood-Pentwood-Winston",
    "Taylor Heights", "Ten Hills", "The Orchards", "Tremont", "Tuscany-Canterbury",
    "Union Square", "University of Maryland", "Upper Fells Point", "Upton",
    "Villages of Homeland",
    "Walbrook", "Waltherson", "Washington Hill", "Washington Village", "Waverly", "West Arlington",
    "West Forest Park", "West Hills", "Westfield", "Westgate", "Westport", "Wilhelm Park", "Wilson Park",
    "Winchester", "Windsor Hills", "Winston-Govans", "Woodberry", "Woodbourne Heights", "Woodbourne-McCabe",
    "Woodmere", "Wyman Park", "Wyndhurst",
    "Yale Heights", "York-Homeland"
  ];
  function attach() {
    var inputs = document.querySelectorAll('input[data-hood]');
    if (!inputs.length) return;
    var dl = document.createElement('datalist');
    dl.id = 'hoodList';
    NAMES.forEach(function (n) { var o = document.createElement('option'); o.value = n; dl.appendChild(o); });
    document.body.appendChild(dl);
    inputs.forEach(function (i) { i.setAttribute('list', 'hoodList'); i.setAttribute('autocomplete', 'off'); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', attach); else attach();
})();
