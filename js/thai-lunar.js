function getThaiLunarDate(inputDate) {
  var dateStr = (inputDate instanceof Date)
    ? inputDate.toISOString().slice(0,10)
    : inputDate;

  var checkYear = parseInt(dateStr.slice(0,4));

  // ใช้ timestamp วันไทย UTC+7 ตรงๆ แทน Date object
  function dateToJulian(y, m, d) {
    // Julian Day Number
    var a = Math.floor((14 - m) / 12);
    var yr = y + 4800 - a;
    var mn = m + 12 * a - 3;
    return d + Math.floor((153*mn+2)/5) + 365*yr + Math.floor(yr/4) - Math.floor(yr/100) + Math.floor(yr/400) - 32045;
  }

  function julianToDate(jd) {
    var a = jd + 32044;
    var b = Math.floor((4*a+3)/146097);
    var c = a - Math.floor((146097*b)/4);
    var d2 = Math.floor((4*c+3)/1461);
    var e = c - Math.floor((1461*d2)/4);
    var m2 = Math.floor((5*e+2)/153);
    var day = e - Math.floor((153*m2+2)/5) + 1;
    var month = m2 + 3 - 12*Math.floor(m2/10);
    var year = 100*b + d2 - 4800 + Math.floor(m2/10);
    return { y: year, m: month, d: day };
  }

  function toStr(jd) {
    var dt = julianToDate(jd);
    return dt.y + '-' + String(dt.m).padStart(2,'0') + '-' + String(dt.d).padStart(2,'0');
  }

  function xlmod(a, b) { return a - b * Math.floor(a / b); }

  var arrAtikawanY = [2500,2506,2513,2516,2522,2530,2533,2540,2543,
                      2549,2552,2559,2563,2568,2575,2578,2586,2589,2595];
  var beginYear = 1957;

  // Julian Day ของ 1956-12-03
  var beginJD = dateToJulian(1956, 12, 3);

  // Julian Day ของวันที่ค้นหา
  var parts = dateStr.split('-');
  var targetJD = dateToJulian(parseInt(parts[0]), parseInt(parts[1]), parseInt(parts[2]));

  var dayAdd = 0;
  var result = null;

  for (var i = beginYear; i <= checkYear + 1; i++) {
    var isAtikamas = (xlmod(((i - 78) - 0.45222), 2.7118886) < 1) ? 1 : 0;
    // ปีที่สูตรให้ผลเลื่อนไป 1 ปี เทียบกับปฏิทินจริง: อธิกมาสคือ 2536 และ 2555 (ไม่ใช่ 2537, 2556)
    if (i === 1993 || i === 2012) isAtikamas = 1;
    if (i === 1994 || i === 2013) isAtikamas = 0;
    var isAtikawan = arrAtikawanY.includes(i + 543) ? 1 : 0;
    var dayInYear = 354;
    if (isAtikamas) dayInYear = 384;
    if (isAtikawan) dayInYear = 355;

    var startJD = beginJD + dayAdd;
    dayAdd += dayInYear;

    // ข้ามปีที่ไม่เกี่ยว
    if (startJD + dayInYear + 60 < targetJD) continue;
    if (startJD > targetJD + 30) break;

    var cUDay = 0, cDDay = 0, currentMonth = 1;
    var doubleMonth = false, doubleMonthEight = '';

    for (var v = 0; v < (dayInYear + 60); v++) {
      var finalDDay = (currentMonth % 2 === 1) ? 14 : 15;
      if (isAtikawan && currentMonth === 7) finalDDay = 15;

      if (cDDay === finalDDay) {
        currentMonth++;
        if (currentMonth === 13) currentMonth = 1;
        if (isAtikamas && currentMonth === 9 && !doubleMonth) {
          currentMonth--;
          doubleMonth = true;
          doubleMonthEight = 'หลัง';
        } else {
          doubleMonthEight = '';
        }
        cUDay = 0;
        cDDay = 0;
      }

      if (cUDay < 15) { cUDay++; }
      else { if (cDDay < finalDDay) cDDay++; }

      var thisJD = startJD + v;

      if (thisJD === targetJD) {
        result = {
          waxing: cDDay === 0,
          day: cDDay > 0 ? cDDay : cUDay,
          month: currentMonth,
          monthDouble: doubleMonthEight,
          text: (cDDay > 0
            ? 'แรม ' + cDDay + ' ค่ำ เดือน ' + currentMonth
            : 'ขึ้น ' + cUDay + ' ค่ำ เดือน ' + currentMonth)
            + (doubleMonthEight ? ' ' + doubleMonthEight : '')
        };
        break;
      }
      if (thisJD > targetJD) break;
    }
    if (result) break;
  }

  if (!result && targetJD < beginJD) return getThaiLunarDateEarly(targetJD);
  return result || { text: 'ไม่พบข้อมูล' };
}

// ─── สำหรับวันเกิดก่อน 3 ธ.ค. 2499 (ก่อนจุดเริ่มของตารางด้านบน) ───
// หาวันเริ่มเดือนจากวันจันทร์ดับทางดาราศาสตร์ แล้วนับเดือนถอยหลังจากเดือนอ้ายปี 2500
// ใช้สูตรอธิกมาสเดียวกับด้านบน วันขึ้นแรมอาจคลาดจากปฏิทินหลวงได้ราว 1 วัน
function getThaiLunarDateEarly(targetJD) {
  function xlmod(a, b) { return a - b * Math.floor(a / b); }
  function isAtikamas(i) { return xlmod(((i - 78) - 0.45222), 2.7118886) < 1; }
  // วันจันทร์ดับ (Meeus) คืนค่า JD เวลาไทย
  function newMoonJD(k) {
    var T = k / 1236.85, r = Math.PI / 180;
    var jde = 2451550.09766 + 29.530588861 * k + 0.00015437 * T * T;
    var M  = (2.5534 + 29.10535670 * k) * r;
    var Mp = (201.5643 + 385.81693528 * k) * r;
    var F  = (160.7108 + 390.67050284 * k) * r;
    jde += -0.40720 * Math.sin(Mp) + 0.17241 * Math.sin(M) + 0.01608 * Math.sin(2 * Mp)
         + 0.01039 * Math.sin(2 * F) + 0.00739 * Math.sin(Mp - M) - 0.00514 * Math.sin(Mp + M)
         + 0.00208 * Math.sin(2 * M) - 0.00111 * Math.sin(Mp - 2 * F);
    return jde + 7 / 24;
  }
  // วันขึ้น 1 ค่ำ = วันถัดจากวันจันทร์ดับ (เลขวันจูเลียนแบบวันปฏิทิน)
  // ปฏิทินไทยเป็นแบบคำนวณล่วงหน้า วันขึ้น 1 ค่ำ จึงคลาดจากจันทร์ดับจริงได้ 1-2 วัน
  function monthStart(k) { var t = newMoonJD(k) + 0.5; return Math.floor(t) + ((t % 1) >= 0.5 ? 1 : 0); }

  var anchorJD = 2435811; // 3 ธ.ค. 2499 = ขึ้น 1 ค่ำ เดือนอ้าย
  var k0 = Math.round((anchorJD - 2451550.09766) / 29.530588861);
  while (monthStart(k0) > anchorJD) k0--;
  while (monthStart(k0 + 1) <= anchorJD) k0++;

  var k = k0, year = 1957;
  for (var guard = 0; guard < 200; guard++) {
    year--;
    var ati = isAtikamas(year);
    var labels = ati ? [1,2,3,4,5,6,7,8,8,9,10,11,12] : [1,2,3,4,5,6,7,8,9,10,11,12];
    var first = k - labels.length;           // เดือนอ้ายของปีจันทรคตินี้
    if (monthStart(first) <= targetJD) {
      for (var j = labels.length - 1; j >= 0; j--) {
        var st = monthStart(first + j);
        if (st <= targetJD) {
          var d = targetJD - st + 1;
          var waxing = d <= 15;
          var dn = waxing ? d : d - 15;
          var dbl = (ati && j === 8) ? 'หลัง' : '';
          return {
            waxing: waxing, day: dn, month: labels[j], monthDouble: dbl, approx: true,
            text: (waxing ? 'ขึ้น ' : 'แรม ') + dn + ' ค่ำ เดือน ' + labels[j] + (dbl ? ' ' + dbl : '') + ' (โดยประมาณ)'
          };
        }
      }
    }
    k = first;
  }
  return { text: 'ไม่พบข้อมูล' };
}
