const FILE_PATHS = {
  stop: "6/60/Japan_road_sign_330-A.svg",
  "no-entry": "6/69/Japan_road_sign_303.svg",
  "road-closed": "2/2d/Japan_road_sign_301.svg",
  "no-motor-vehicles": "c/cf/Japan_road_sign_310.svg",
  "no-cycles": "3/35/Japan_road_sign_309.svg",
  "one-way": "8/87/Japan_road_sign_326-B.svg",
  "max-speed": "7/74/Japan_road_sign_323_(50).svg",
  "min-speed": "1/14/Japan_road_sign_324_(50).svg",
  "no-turns": "f/fb/Japan_road_sign_311-C.svg",
  "turn-left-or-right": "b/ba/Japan_road_sign_311-D.svg",
  "no-u-turn": "8/8a/Japan_road_sign_313.svg",
  "no-overtaking": "7/78/Japan_road_sign_314.svg",
  "no-parking": "3/35/Japan_road_sign_316.svg",
  "no-stopping": "1/1a/Japan_road_sign_315.svg",
  parking: "c/cb/Japanese_Road_sign_(Parking_lot_A,_Parking_permitted).svg",
  slow: "b/b9/Japan_road_sign_329-A.svg",
  "give-way": "d/d0/Japan_road_sign_509.svg",
  "keep-left": "0/09/Japan_road_sign_311-F-L.svg",
  crossroads: "a/ad/Japan_road_sign_201-A.svg",
  "sharp-bend": "b/b0/Japan_road_sign_203-R.svg",
  "narrow-road": "5/57/Japan_road_sign_212.svg",
  "slippery-road": "4/40/Japan_road_sign_209.svg",
  railway: "6/64/Japan_road_sign_207-B.svg",
  school: "8/84/Japan_road_sign_208.svg",
  "pedestrian-crossing": "6/62/Japan_road_sign_407-A.svg",
  "bicycle-crossing": "a/a1/Japan_road_sign_407-2.svg",
  "shared-path": "3/36/Japan_road_sign_325-3.svg",
  "pedestrian-only": "8/8a/Japan_road_sign_325-4.svg",
  "no-pedestrians": "e/ee/Japan_road_sign_331.svg",
  "animal-crossing": "4/45/Japan_road_sign_214-2.svg",
  "national-route": "8/8b/Japanese_National_Route_Sign_0020.svg",
  expressway: "e/e8/JP_Expressway_E1.svg",
  "street-name": "1/1e/Japanese_Road_sign_119-B.svg",
  "distance-sign": "9/9d/Japanese_Road_sign_105-A.svg",
  "traffic-signal": "a/a2/Japan_road_sign_208-2.svg",
  "no-trucks": "2/29/Japan_road_sign_305.svg",
  "no-buses": "3/3b/Japan_road_sign_306.svg",
  "no-motorcycles": "f/f8/Japan_road_sign_307.svg",
  "no-dangerous-goods": "e/eb/Japan_road_sign_319.svg",
  "turn-left": "e/e2/Japan_road_sign_311-B-L.svg",
  "turn-right": "e/ee/Japan_road_sign_311-B-R.svg",
  roundabout: "3/35/Japan_road_sign_327-10.svg",
  "straight-or-left": "7/70/Japan_road_sign_311-A-L.svg",
  "restricted-parking": "3/37/Japan_road_sign_318.svg",
  "stopping-permitted": "3/3c/Japan_road_sign_404.svg",
  "priority-road": "c/cf/Japan_road_sign_405.svg",
  "stop-line": "2/24/Japanese_road_sign_406-2.svg",
  "t-junction": "a/a0/Japan_road_sign_201-C.svg",
  "roundabout-ahead": "9/96/Japan_road_sign_201-2.svg",
  "steep-descent": "f/f0/Japan_road_sign_212-4.svg",
  "roadworks": "d/d3/Japan_road_sign_213.svg",
  "bicycle-lane": "6/6b/Japanese_road_sign_327-4-2.svg",
  "school-crossing": "5/5d/Japan_road_sign_407-B.svg",
  "cycle-pedestrian-crossing": "e/ef/Japan_road_sign_407-3.svg",
  "bicycle-side-by-side": "5/5a/Japan_road_sign_401.svg",
  "expressway-exit": "1/18/Japanese_Road_sign_(Exit_A).svg",
  "expressway-ramp": "0/0c/Japanese_Road_sign_103-B.svg",
  "expressway-distances": "4/4d/Japanese_Road_sign_(Area_and_Distance_B).svg",
  "prefectural-route": "e/e4/Fukuoka_Pref_Route_Sign_0758.svg",
  detour: "2/23/Japanese_Road_sign_120-A.svg",
  "no-pedestrian-crossing": "6/69/Japan_road_sign_332.svg",
  "honk-horn": "3/39/Japan_road_sign_328.svg",
  "bicycle-one-way": "d/d5/Japan_road_sign_326-2-A-L.svg",
  "bus-only-lane": "5/50/Japanese_road_sign_327-4.svg",
  "bus-priority-lane": "9/9a/Japanese_road_sign_327-5.svg",
  "road-restriction-ahead": "0/02/Japanese_road_sign_409-A.svg",
  "falling-rocks": "1/1c/Japan_road_sign_209-2.svg",
  "steep-ascent": "b/b7/Japan_road_sign_212-3.svg",
  "snow-chains-required": "4/40/Japan_road_sign_310-3.svg",
  "supplement-100m": "9/99/Japan_road_sign_501_100m.svg",
  "supplement-except-sundays": "9/9c/Japan_road_sign_502_exc_Sunday_and_Holiday.svg",
  "supplement-time-8-20": "d/da/Japan_road_sign_502_8-20.svg"
};

const COMMONS_ORIGINAL = "https://upload.wikimedia.org/wikipedia/commons/";
const COMMONS_FILE_PAGE = "https://commons.wikimedia.org/wiki/File:";

export function signImageUrl(signId) {
  const path = FILE_PATHS[signId];
  return path ? `${COMMONS_ORIGINAL}${path}` : null;
}

export function signImageSource(signId) {
  const path = FILE_PATHS[signId];
  return path ? `${COMMONS_FILE_PAGE}${path.slice(path.lastIndexOf("/") + 1)}` : null;
}

export function signImageFilename(signId) {
  const path = FILE_PATHS[signId];
  return path ? path.slice(path.lastIndexOf("/") + 1) : null;
}
