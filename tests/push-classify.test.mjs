// تشغيل: node tests/push-classify.test.mjs
// بيتأكد إن كود نتيجة الإرسال بيتصنّف صح: الميت يتشال، والمؤقت يتساب.
import { isDeadStatus, endpointsToPrune, countByStatus } from '../api/_push-classify.js';

let pass = 0;
let fail = 0;

function check(name, ok, detail) {
  if (ok) {
    pass += 1;
    return;
  }
  fail += 1;
  console.log(`FAIL ${name}${detail ? ` -> ${detail}` : ''}`);
}

check('404 dead', isDeadStatus(404));
check('410 dead', isDeadStatus(410));
check('403 dead (مفتاح مختلف)', isDeadStatus(403));
check('400 dead (اشتراك بايظ)', isDeadStatus(400));
check('429 مش ميت', !isDeadStatus(429));
check('500 مش ميت', !isDeadStatus(500));
check('undefined مش ميت', !isDeadStatus(undefined));

const dead = ['https://fcm.googleapis.com/fcm/send/a', 'https://fcm.googleapis.com/fcm/send/b'];
check('بيتشالوا لو فيه إرسال نجح', JSON.stringify(endpointsToPrune(dead, 5)) === JSON.stringify(dead));
check('مش بيتشالوا لو ولا واحد وصل', endpointsToPrune(dead, 0).length === 0);
check('مفيش حاجة تتشال من غير ميت', endpointsToPrune([], 5).length === 0);

const codes = countByStatus([{ statusCode: 403 }, { statusCode: 403 }, { statusCode: 429 }, { statusCode: 0 }]);
check('عدّاد الأكواد', codes[403] === 2 && codes[429] === 1 && codes[0] === 1, JSON.stringify(codes));

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
