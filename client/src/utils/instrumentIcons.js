// client/src/utils/instrumentIcons.js

export const SVG_PATHS = {
  // String instruments (Violin-like silhouette)
  string: "M9 3C9 2.5 9.5 2 10 2H14C14.5 2 15 2.5 15 3V6C15 7.5 13.5 8.5 13.5 10V14C13.5 15.5 15 16.5 15 18V21C15 21.5 14.5 22 14 22H10C9.5 22 9 21.5 9 21V18C9 16.5 10.5 15.5 10.5 14V10C10.5 8.5 9 7.5 9 6V3Z M12 2V22 M16 4V20 M8 4V20",
  
  // Woodwinds (Flute/Clarinet-like tube)
  woodwind: "M6 22L20 4C20.5 3.5 21.5 4 21 4.5L7 22.5C6.5 23 5.5 22.5 6 22Z M8 18A1 1 0 108 20A1 1 0 108 18Z M11 14A1 1 0 1011 16A1 1 0 1011 14Z M14 10A1 1 0 1014 12A1 1 0 1014 10Z M17 6A1 1 0 1017 8A1 1 0 1017 6Z",
  
  // Brass (Horn/Trumpet bell)
  brass: "M4 14V10H9L14 6V18L9 14H4Z M16 6C18 6 20 8 20 12C20 16 18 18 16 18V6Z",
  
  // Percussion (Drum)
  percussion: "M3 8C3 6.5 7.5 5 12 5C16.5 5 21 6.5 21 8C21 9.5 16.5 11 12 11C7.5 11 3 9.5 3 8Z M3 8V16C3 17.5 7.5 19 12 19C16.5 19 21 17.5 21 16V8 M3 12C3 13.5 7.5 15 12 15C16.5 15 21 13.5 21 12 M7 18.5V11 M17 18.5V11",

  // Default Treble Clef
  default: "M10 20C8 20 7 19 7 17.5C7 15.5 8.5 14.5 10 14.5C11.5 14.5 13 14 13 12C13 10 11.5 9 10 9C8.5 9 7 10 7 12H5C5 9 7.5 7 10 7C12.5 7 15 8.5 15 12C15 15 13 16.5 10 16.5C9.5 16.5 8.5 16.8 8.5 17.5C8.5 18 9 18.5 10 18.5V20Z M10 2V22 M14 5L10 2"
};

export function getInstrumentIconPath(sectionStr) {
  if (!sectionStr) return SVG_PATHS.default;
  const s = sectionStr.toLowerCase();
  
  if (['violin', 'viola', 'cello', 'bass', 'harp', '小提琴', '中提琴', '大提琴', '低音提琴', '豎琴'].some(k => s.includes(k))) {
    return SVG_PATHS.string;
  }
  if (['flute', 'oboe', 'clarinet', 'bassoon', '長笛', '雙簧管', '單簧管', '巴松'].some(k => s.includes(k))) {
    return SVG_PATHS.woodwind;
  }
  if (['horn', 'trumpet', 'trombone', 'tuba', '法國號', '小號', '長號', '低音號'].some(k => s.includes(k))) {
    return SVG_PATHS.brass;
  }
  if (['timpani', 'percussion', '定音鼓', '打擊'].some(k => s.includes(k))) {
    return SVG_PATHS.percussion;
  }
  
  // Return a generic clef or string for everything else
  return SVG_PATHS.default;
}
