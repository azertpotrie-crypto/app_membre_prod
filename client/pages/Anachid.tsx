import { useEffect, useMemo, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { Preferences } from "@capacitor/preferences";
import Layout from "@/components/Layout";
import { BookOpen, Search, Download, Smartphone, ChevronDown, ChevronUp, Loader2, CheckCircle2 } from "lucide-react";

type Song = { id: number; title: string; lyrics: string };
const songs: Song[] = [
  {
    "id": 1,
    "title": "أشرقت شمسنا",
    "lyrics": "أشرقت شمسنا على جمعيتنا\nترسل إلينا بأشعتها\nخيوط مرسوم عليها مكتوب\nصباح سعيد صباح سعيد"
  },
  {
    "id": 2,
    "title": "هادي شميسة",
    "lyrics": "هادي شميسة طلات علينا\nفالمخيم / فالجمعية\nوتقول لينا جميعا هيوا إلى النشاط\nلا لا لا لا لا لا لا لا\nأطرو أطفال فالمخيم / فالجمعية مجتمعين\nكي نشدو أناشيد دائما تربوية\nلا لا لا لا لا لا لا لا"
  },
  {
    "id": 3,
    "title": "من كوة لنا",
    "lyrics": "من كوة لــــنا\nو من خصاص الباب\nدخل خيمــتنا\nبـصبــلا نـــقاب\nما سال رأينا\nحــــــقا لـــنا الــعــتـاب\nأو نال إذنــنا\nيا عــــجب الــعجاب\nدخلت خيمتكم\nفــــقط لأخــــبركــم\nالليل قد ولى\nو الصــــبح قــد أتــى"
  },
  {
    "id": 4,
    "title": "ضحك الصباح",
    "lyrics": "ضحك الصباح لشمس الصباح\nأهلا وسهلا عروسة الفجر\nأهلا وسهلا صديقة البدر\nشمس الصباح توقظ الفلاح\nو البلبل الصداح قد غنى وصاح"
  },
  {
    "id": 5,
    "title": "الفجر جميل",
    "lyrics": "الفجر جميل كله أنوار\nالفجر جميل نبع الحياة\nسرور نشاط أبدا نغنى (2)\nانهض يا فتى إلى العمل\nانهضي يا فتاة إلى العمل"
  },
  {
    "id": 6,
    "title": "أقبل الصبح بهيجا",
    "lyrics": "أقبل الصبح بهيجا\nيملأ الجو حياة\nوانبرى الطير غناء\nينعش الصدر صداه\nفأفيقوا يا رفاقي\nوتناجوا يا صحاب\nكل من يهوى الطبيعة\nينبغي أن لا ينام"
  },
  {
    "id": 7,
    "title": "لاح الصباح",
    "lyrics": "لاح الصباح والطير صاح فوق الغصون بين البطاح\nيا نائمين قوموا اعملوا ودعوا المنام لا تكسلوا\nالنحل طاف بين الغصون ترك الولاء وأتى يدور\nيجني من الزهر العسل أرأيت كم يبغي العمل"
  },
  {
    "id": 8,
    "title": "هاهي تبدو من بعيد",
    "lyrics": "هاهي تبدو من بعيد\nتبشرنا بيوم جديد\nفافرحوا وامرحوا\nهذا يوم سعيد\nقوموا في الصباح\nرفقة الفلاح\nلتقطفوا النجاح\nبالجد والكفاح"
  },
  {
    "id": 9,
    "title": "صباح سعيد",
    "lyrics": "صباح سعيد بحلول يوم جديد\nقوموا قوموا يا نيام (2)\nلللاللاللاللا\nكل شيء في الصباح هو أساس النجاح\nقوموا قوموا يا نيام (2)\nلللاللاللاللا"
  },
  {
    "id": 10,
    "title": "قم باكر",
    "lyrics": "قم باكر قم باكر قبل مطير العصافير\nقل بابا صباح الخير قل ماما يا نور العين\nباب صباح ماما يا نور العين\nاغسل وجهك ثم يديك نشفهما بالمنديل\nباب صباح الخير ماما يا نور العين"
  },
  {
    "id": 11,
    "title": "أصباح الخير شميسة",
    "lyrics": "أصباح الخير شميسة طليتي (2)\nأوفيقتي الأطفال صلاة الفجر (2)\nأجناني طاب أو دار الغلة (2)\nتفاح وليمون بنان وكمثرى (2)\nأحجيت أو جيت في جبل عرفة (2)\nأوزرت الأصدقاء لكانوا في الشرفة (2)"
  },
  {
    "id": 12,
    "title": "أطل الصباح",
    "lyrics": "أطل الصباح وعاد النهار\nفقام الكبار وقام الصغار\nفحمدا وشكرا لرب الأنام\nعلى الشمس والنور بعد الظلام"
  },
  {
    "id": 13,
    "title": "حل الصباح",
    "lyrics": "حل الصباح والليل راح\nو الزهر فاح على الخيام\nهيا أخي هيا أختي\nنحيي الصباح نحيي الرباح\nنحيي الصبااااااح\nنحي الرباااااااح"
  },
  {
    "id": 14,
    "title": "قالت عصفورتنا",
    "lyrics": "قالت عصفورتنا عجبتها جنينتنا\nسكنت فوق شجرتنا على غصن التفاحة\nحدانة لقات الراحة حدانة لقات الراحة\nورد وفل مفاتح ونحلة تتفاسح\nو العصفور سابح للخلق مداحة\nحدانة لقات الراحة حدانة لقات الراحة\nجارتنا نحبوهانعزوها نودوها\nلازم نحترموهانعملوهابملاحة\nحدانة لقات الراحة حدانة لقات الراحة"
  },
  {
    "id": 15,
    "title": "يا نجوما في السماء",
    "lyrics": "يا نجوما في السماء\nيا لآلئ الفضاء\nأحجبي عنا العناء\nليلة هذا المساء\nفي جمعية (اسم الجمعية)\nكلنا إخوان صفاء\nشاركينا في الغناء\nليلة هذا المساء"
  },
  {
    "id": 16,
    "title": "الدنيا ما أحلاها",
    "lyrics": "الدنيا ما أحلاها والنفس ما أهناها\nنجوم في الأعالي تشع كاللآلئ\nمساء النور مساء النور\nالبدر في علاه يهيم في سماه\nرباه ما أبهاه رباه ما أصفاه\nمساء النور مساء النور"
  },
  {
    "id": 17,
    "title": "أهلا بالمساء",
    "lyrics": "أهلا بالمساء أهلا بنجوم السماء\nيا إخوان هيوا يا إخوان\nيا فتيان هيوا يا فتيان\nورحبوا بالمساء\nورحبوا بنجوم السماء\nكم سهرنا من ليالي\nكم تعبنا ولم نبالي\nتعال أخي تعالي أختي\nورحبوا بالمساء"
  },
  {
    "id": 18,
    "title": "غابت الشمس",
    "lyrics": "غابت الشمس وقد عم الظلام\nودنا للطفل وقت لكي ينام (2)\nفتهيأ للرقاد يا غلام (2)\nوقبيل النوم لا تنسى السلام\nحي أهلك بعز واحترام"
  },
  {
    "id": 19,
    "title": "الدنيا ما أحلاها (2)",
    "lyrics": "الدنيا ما أحلاها والنفس ما أهناها\nنجوم في الأعالي تشع كاللآلئ\nمساء النور مساء النور\nالبدر في علاه يهيم في سماه\nرباه ما أبهاه رباه ما أصفاه\nمساء النور مساء النور"
  },
  {
    "id": 20,
    "title": "أهلا بالمساء (2)",
    "lyrics": "أهلا بالمساء أهلا بنجوم السماء\nيا إخوان هيوا هيوا يا إخوان\nيا فتيان هيوا هيوا يا فتيان\nورحبوا بالمساء ورحبوا بنجوم السماء\nكم سهرنا من الليالي كم تعبنا ولم نبالي\nتعالى أخي تعالي أختي"
  },
  {
    "id": 21,
    "title": "سأرحل إلى هناك",
    "lyrics": "سأرحل إلى هناك\nلأرى شمسي تغيب\nشمس الأصيل بدت تميل\nلأرى شمسي تغيب\nو أغني للحبيب أهاها ها\nو أقول محلى المغيب"
  },
  {
    "id": 22,
    "title": "هناك من وراء الجبال",
    "lyrics": "هناك هناك هناك من وراء الجبال\nهناك شمس تغيب\nهناك هناك هناك من وراء الجبال\nهناك صمت رهيب\nهيا بنا إلى هناك وصوتنا كله غناء\nهناك من وراء الجبال هناك هناك\nهناك ذكريات خالدات والمعالم باقيات\nبعدنا من وراء الجبال هناك هناك هناك"
  },
  {
    "id": 23,
    "title": "غابت الشمس (الليلة)",
    "lyrics": "غابت الشمس واسودت الدنيا الدنيا\nيا ليلة اجتمعنا فيها يا ليلة سهرنا فيها\nمع الظلام والسكون مع الظلام والسكون\nنجمة في السماء ترشدنا ويحضر الهلال مجلسنا\nيا ليلة اجتمعنا فيها يا ليلة سهرنا فيها"
  },
  {
    "id": 24,
    "title": "أو شمس الليل وين تغيب",
    "lyrics": "أو شمس الليل وين تغيب شمس الليل احين تروح\nاوين تغيب احين تروح\nوالقمر يبان بعيد والقمر يبان قريب\nويبان بعيد ويبان قريب\nولا لا لا لا لا لا لا لا لا لا لا\nفلسطين أرض الجدود\nلازم تعود لازم تعود\nولا لا لا لا لا لا لا لا لا لا لا"
  },
  {
    "id": 25,
    "title": "يا نسيم احمل سلامي",
    "lyrics": "يا نسيم احمل سلامي للذي قد غاب عني\nو لما أنت جافي قل له البعد يضني\nو لما أنت جافي للأحباب للأصحاب\nمن كل قلبي من كل قلبي"
  },
  {
    "id": 26,
    "title": "يا شمس هذا المساء",
    "lyrics": "يا شمس هذا المساء هذا المساء\nأراك الآن ترحلين تاركة لنا الظلام\nيحوم حول الخيام يحوم حول الخيام\nآمالنا أن ترسلي لنا القمر\nينير لنا الدروب ويرفع عنا الظلام"
  },
  {
    "id": 27,
    "title": "هو ذا الليل أتى",
    "lyrics": "هو ذا الليل أتى ذا الليل أتى\nأها أها أها هو ذا الليل أتى\nباسطا جنح الظلام ذا الليل أتى\nكل من فوق الربى ذا الليل أتى\nقد تغنى ثم نام ذا الليل أتى"
  },
  {
    "id": 28,
    "title": "يا ليل",
    "lyrics": "للل يا ليل لللل يا ليل\nغنوا معي واشدوا معي\nغنوا معي أحلى الأغاني\nواشدوا معي لحن الأماني\nاللازمة\nكل الأوتار فرحت به رقصت له رقص الخيام\nنشدت له لحن الوئام\nاللازمة"
  },
  {
    "id": 29,
    "title": "ياك الليل راح علينا",
    "lyrics": "ياك الليل راح علينا والخيام بعيدا علينا\nيا إطار شعل لي النار يا إطار شعل لي النار\nشوف الليل كيف سواد ما تسمع غير حس الواد\nيا إطار شعل لي النار يا إطار شعل لي النار"
  },
  {
    "id": 30,
    "title": "البدر ليلا",
    "lyrics": "البدر ليلا ينير غربتنا (2)\nو الياسمين يفوح من حولنا (2)\nيا هذا الليل لا لا يا هذا الليل\nسافر بعيدا أوضح قليلا\nفنحن في انتظارك يا هذا الليل"
  },
  {
    "id": 31,
    "title": "حلمت ذات ليلة",
    "lyrics": "حلمت ذات ليلة بأن لي زورق\nأطوف في السماء في لونها الأزرق\nوأنني صياد اصطاد بالشباك\nسربا من النجوم كأنها أسماك\nاللازمة\nوأن لي شباك يشع منها النور\nدقيقة شفافة كأنها البلور\nاللازمة"
  },
  {
    "id": 32,
    "title": "على فراشك",
    "lyrics": "على فراشك يا صغيرة نامي إلى الصباح (2)\nو احلمي حلما لذيذا كله أفراح (2)\nلا لا لا لا لا نم نم يا صغيرة\nلا لا لا لا لا غدا يأتي الصباح"
  },
  {
    "id": 33,
    "title": "عواد يا عواد",
    "lyrics": "عواد يا عواد سمعنا نغمة حزينة\nراحنا جنب الواد ومن الهم هنينا\nعواد عواد عواد يا عواد\nنسينا فيامنا فكرنا في الماضي\nواش احنا هما حنا ولا الزمان بنا غادي\nعواد عواد عواد يا عواد\nاللازمة\nخرجي يا ديك الدمعة وعلى خدي نزلي\nطفي معاك الشمعة ولأصلك ولي\nعواد يا عواد\nاللازمة\nأنتي الخدود الحمرا ويا اللي مسقية\nلكن في هاذ المرة نسينا رياح الشتوية\nعواد يا عواد\nاللازمة"
  },
  {
    "id": 34,
    "title": "سمعوا لحكاية",
    "lyrics": "سمعوا لحكاية أيا يا يا تعرفوا مبياها ها\nلخلنا هكذا ودار علينا\nزن زن زن زن يا نحل ودتيرحيق وعسل\nكلتنا غير بالمهل ولدوا فينا حصل\nسير يا نسيني أيا يا يا يجينهار وتجني هي هي\nوتقولي سامحني هي هي ساعة تكون ضيعتني\nكنا وردة فجنان كنا سكة وثران\nهجنا وصرنا ثيران تابعين الزيف لحمر\nاللازمة\nوحكايتنا طويلة وما تسليش الليلة\nنحلوها بين ادينا كيف نحلو عيننا\nسمعتوا الحكاية أيا يا يا وعرفتوا ما بنا ها ها\nلخلنا هكذا ودارت علينا"
  },
  {
    "id": 35,
    "title": "بين الأشجار",
    "lyrics": "بين الأشجار وشدى الأزهار وصدى الأطيار\nقد سار قطار قد سار قطار\nبوم تك تك بوم\nأمسك بيدي أو خذ عضدي لا تبتعدي\nها نحن قطار بوم تك تك بوم\nسر قدامي خذ بزمامي وبق أمامي\nها نحن قطار بوم تك تك بوم"
  },
  {
    "id": 36,
    "title": "طائر يغني",
    "lyrics": "طائر يغني بصوته يغني\nبلحنه يغني لاليا للاأهلاليا للا\nينشر السلام والحب والوئام\nطائر يغني لاليا للاأهلاليا للا\nفي أفق لاح يحرك الجناح\nطائر يغني لاليا للاأهلاليا للا"
  },
  {
    "id": 37,
    "title": "ريم ريم",
    "lyrics": "ريم ريم مر نسيم\nفي بستان اللوز\nقالت زهرة لوز\nاسم الزهر قديم\nسميناها ريم"
  },
  {
    "id": 38,
    "title": "أركان",
    "lyrics": "أركان يا هبة السماء\nيا إرث الجدود يا شمعة تذوب يا فخر الجنوب\nولايلالالايلايلالا\nأركان تنادي كل العالم تنادي باسم الحب\nباسم الرجاء تأمل في البقاء\nولايلالالايلايلالا"
  },
  {
    "id": 39,
    "title": "يا غزالة",
    "lyrics": "الله يهديك يا غزالة يا غزالة\nخليتي قلبي في حالة في حالة\nعمرتي قلبي بتخمام وعليك يا غزالة راني حيران\nهاكي وردة شميها شميها\nوفهمي المعنى لي فيها لي فيها"
  },
  {
    "id": 40,
    "title": "نشيد التعارف",
    "lyrics": "أو لا لا أو لا لا\nأو لا لا أو لا لا\nفلان ما جانا\nأحنا نمشيو لو\nأشنو نهديولو\nنهديولو وردة\nوردة على وردة\nمن بستان المخيم\nأو لا لا أو لا لا"
  },
  {
    "id": 41,
    "title": "عليك مني السلام",
    "lyrics": "عليك مني السلام يا أرض أجدادي ففيك طاب المقام وطاب إنشادي\nأحببت فيك السهر وبهجة النادي أحببت ضوء القمر والكوكب الهادي\nوالليل لما اعتكر والنهر والوادي والفجر لما انتشر في أرض أجدادي\nاللازمة\nأهوى عيون العسل أهوى سواقيها أهوى ثلوج الجبل ذابت لأليها\nهذي مجاري الأمل سبحان مجريها سالت كدمع المقل في أرض أجدادي\nاللازمة\nيا قوم هذا الوطن نفسي تناجيه فعالجوا في المحن جراح أهليه\nإن تهجروه فمن في الخطب يحميه يا ما أحيل السكن في أرض أجدادي"
  },
  {
    "id": 42,
    "title": "بغيت نقرا",
    "lyrics": "بغيت نقرا بغيت نقرا حتى أنا راني إنسان\nشبعتوني هضرة بعتوني بلا ثمن\nماشي حجرة صخرة أنا قلب بوجدان\nوعلاش هاد القهرة يا ناس أو يا جيران\nاللازمة\nنظروا في مرة شهدوا لي بالحنان\nنولي وردة حمرة أنا زين كل مكان\nاللازمة\nهي بذرة خضرة بيها يفيض الحنان\nويلا زرعتوا بذرة غدا يعمر الجنان"
  },
  {
    "id": 43,
    "title": "كل من يهوى مناك",
    "lyrics": "كل من يهوى مناك يبحث السلوى هناك\nلا أرضى خلا سواك دائما أسمع نداك\nأنا متيم في هواك في كل حين أراك\nالله جل حماك بالحسن فيه صداك\nكن جميلا في رؤاك وعد إلى كنه صباك\nالله جل حباك بالحسن في صداك\nكلمات: فريد المنصوري"
  },
  {
    "id": 44,
    "title": "شيخ عجوز",
    "lyrics": "شيخ عجوز دوما أجول\nفي كل أرض أنا غريب\nولليقين أن إلهي\nغدا سوف يرحمني\nأرحل إلى جوار ربي\nلألتقي بأجدادي\nهناك ألتقي بأمي\nهناك تقر عيني"
  },
  {
    "id": 45,
    "title": "لو لو لو لولالي",
    "lyrics": "لو لو لو لو لالي لو لو لو لالي لو لالي لو\nوقف الطير على الغصون ينشد اللحن الحنون\nو يقول في سرور لو لو لو لو لالي\nجاء صياد شؤوم قتل الطير الحبور\nمن يقول في سرور لو لو لو لو لالي\nفبكى الغصن على العصفور قائلا من سيقول\nلو لو لو لو لالي لو لو لو لو لالي"
  },
  {
    "id": 46,
    "title": "دميتي الصغيرة",
    "lyrics": "دميتي الصغيرة جميلة ما أحلاها\nتؤنسني في نومي دميتي أميرة\nدميتي الصغيرة وديعة ولها فستان\nوجهها البريء يشع عطفا وحنان\nحين أغني لها بصوتي تعجبها الألحان\nوحين أنام أحضنها في أمن وأمان"
  },
  {
    "id": 47,
    "title": "نحن الأرانب",
    "lyrics": "نحن الأرانب نحن الأرانب\nنجري ونلعب في كل جانب\nنحن الثعالب نحن الثعالب\nنجري ونقفز على الأرانب\nبالله عليك أشفق علي أنا واحد لوالدي\nكلا وكلا كلا وكلا\nأنا منذ الأمس ما ذقت الأكل"
  },
  {
    "id": 48,
    "title": "موجتي",
    "lyrics": "كلمات أمزيل – ألحان شكيب الخليفي\nموجتي موجتي موجتي موجتي\nتحملني تداعبني تراقصني\nتنعشني موجتي"
  },
  {
    "id": 49,
    "title": "أبي يا مصدر الأمان",
    "lyrics": "أبي أبي يا مصدر الأمان\nأبي أبي راعيتني منذ زمان\nعلمتني سور القرآن\nحكيت لي سير العدنان\nشرحت لي أركان الإيمان\nشرحت لي أركان الإيمان"
  },
  {
    "id": 50,
    "title": "قصة حياتي",
    "lyrics": "قصة حياتي بدأت معك وأنت يا كشفيتي يا روحي حياتي\nحققت الاندماج وأنت هي العلاج قلبي عليك هاج وحدك يا الكشفية\nولالاولالاو لالالا ولالا\nكنت وحدي أجول لا خليل يواسيني أين هي الحلول وشكون يسمعني حتى لقيت المدلول كشافة يفهموني\nنعيش معاك على طول وحدك يا الكشفية\nولالاولالاو لالالا ولالا\nحبي ليك انتصافي أنا معاك لا تخافي قطعت جبال وفيافي من أجلك غير نتيا\nأنت طريقي في الحياة عندي معاك ذكريات نبقا فداك حتى الممات وحدك يا الكشفية\nولالاولالاو لالالا ولالا\nما حلاك يا معمورة أرضك جنة خضرة فيك تحلى السهرة وليلي القمرية\nأشبالك عجبوني الكشافة يفهموني الجوالة يسعدوني تربيتك يا الكشفية"
  },
  {
    "id": 51,
    "title": "أيا إخوان",
    "lyrics": "أيا إخوان سمعوا ليا نحكي لكم ما جرى ليا\nوالكلمات عربية والألحان إسبانية\nكلشي فرحان تررنتررن كلشي سعدان تررنتررن\nاللالية\nوالسهول والجبال والطيور تغني ألحان\nكلشي فرحان تررنتررن كلشي سعدان تررنتررن\nاللالية\nدامي دامي دامي دانيروا\nايابياخاناطانخيروا\nكلشي فرحان تررنتررن كلشي سعدان تررنتررن\nاللالية"
  },
  {
    "id": 52,
    "title": "كرة الأرض تدور",
    "lyrics": "كرة الأرض تدور\nفظلام ثم نور\nأقبل الصبح يوافي\nفهو جد وسرور\nبهجتي صحة البكور\nثم ترتيب سريري\nفأدائي فرض ربي ربي ربي\nقبل إعدادي فطوري\nكرة الأرض تدور"
  },
  {
    "id": 53,
    "title": "الدنيا حلوة يا حلاوة",
    "lyrics": "الدنيا حلوة يا حلاوة طبيعة جميلة يا غلاوة\nهيا نرقص ونغنى هيا نرقص ونغنى\nإنسي همومك وتبعني إنسي همومك وغني\nهيا نرقص ونغنى هيا نرقص ونغنى\nلاليلاليلي لا لا لاليلاليلي لا لا"
  },
  {
    "id": 54,
    "title": "يحكى أن العصفورة",
    "lyrics": "يحكى أن العصفورة قالت يوما للأولاد\nأنا للوحدة منظورة كونوا مثلي يا أولاد\nطيروا في أرض العربي لا تعترفوا بالأسوار\nرباني أمي وأبي على الحرية والإصرار\nطرنا مع العصفورة نحن ملايين الأولاد\nحررنا الأرض المفقودة حررنا وطن الأجداد"
  },
  {
    "id": 55,
    "title": "عصفوري فر من البرد",
    "lyrics": "عصفوري فر من البرد\nوتسلق نافذة عندي\nعصفوري جاء والجو شتاء\nعصفوري الحلو\nسأحميه وسأطعمه أدفيه"
  },
  {
    "id": 56,
    "title": "طيري يا حمامتي",
    "lyrics": "طيري يا حمامتي يا حمامتي يا حمامتي\nطيري لفاستشوفي حال الناس\nوخبريني وخبريني بأحلى عبارة\nبأحلى عبارة\nطيري يا حمامتي يا حمامتي يا حمامتي\nطيري للمدرسة تشوفي حالت دراسة\nوخبريني وخبريني عن طفل الكراسة\nعن طفل الكراسة\nطيري لفلسطين تشوفي حال لمسكين\nوخبريني وخبريني عن طفل الحجارة"
  },
  {
    "id": 57,
    "title": "الوالدين شحال حنان",
    "lyrics": "الوالدين شحال حنان\nربي ذكرهم في القرآن\nلازم علينا نطيعوهم\nأو بقلوبنا نحبوهم\nيما هيا الكنز ديالي سهرت علي الليالي\nأو بويا راجل غالي حب شعشع في بالي\nمحال ننسى خير الوالدين إلى ميعاد يوم الدين"
  },
  {
    "id": 58,
    "title": "يا رمانة",
    "lyrics": "يا رمانة يا رميمنة يا ستّي ساكنة في حينا\nمشات رمانة تشتري الحليب\nكليها الباقلاتي النصيب\nعطاتو النصايب عطاها الحليب\nقليها لالة تشربي بالهنة\nاللازمة\nمشات رمانة تشتري فلار\nكليها لالة اتي دولار\nعطاتو دلاير عطاها الفلار\nقليها لالة تلبسي بالهنة\nاللازمة\nمشات رمانة تشتري اللحم\nكليها الجازر اتي الدرهم\nعطاتو دراهم عطاها اللحم\nقليها لالة تكلي بالهنة\nاللازمة"
  },
  {
    "id": 59,
    "title": "قد قال لي اليوم صديق",
    "lyrics": "قد قال لي اليوم صديق كيف تسير في الطريق\nقلت له مبتسما أمشي بمظهر يليق\nأنظر دوما للأمام متابعا درب السلام\nمحافظا على النظام مراعيا حق الطريق\nاللازمة\nأسير في أقصى اليمين وفي ممر الراجلين\nمنتبها في كل حين لكل أخطار الطريق\nاللازمة\nعون المرور مرشدي لما يقول أقتدي\nيأخذ دوما بيدي يخرجني من كل ضيق\nاللازمة"
  },
  {
    "id": 60,
    "title": "عصفور سجين في قفص",
    "lyrics": "عصفور سجين في قفص\nأسلاكه تقاوم الفرص\nيريد الخروج للحقل والمروج\nأخرجوه من هناك أنقذوه من الهلاك\nألوان الطبيعة تناديه بحلة بديعة تناجيه\nليغني مع الطيور في رقص وحبور\nسعادتي أخذتها حريتي أعدتها"
  },
  {
    "id": 61,
    "title": "تمتع بالطفولة",
    "lyrics": "تمتع بالطفولة تمتع بالحياة\nفموعد الرجولة يأتي قبل الأوان\nتمتع يا صغيري ويا صغيرتي\nبالعالم الكبير في كل نظرتي\nتمتع باكتشاف الدنيا بأسرها\nوعش مع الأطيار والقصص المثيرة\nوكل ما يفاجئ من لعب صغيرة"
  },
  {
    "id": 62,
    "title": "في كل عالم",
    "lyrics": "في كل عالم عندي عالم\nحبيبة هي الطفولة أحببتها"
  }
];

// Saved songs used to be persisted straight into IndexedDB. On the native
// Android/iOS builds, IndexedDB inside the Capacitor WebView can silently
// fail to open/commit (no console output, no network call -- there was
// never a network call to begin with, since this is a purely local save),
// which is exactly why the button looked like it "did nothing". This is
// the same storage pitfall already solved for the login session (see
// client/lib/offline/sessionStore.ts): @capacitor/preferences writes to
// real native persistent storage and is reliable there, so we use it on
// native and keep localStorage (which already works fine) on the web
// build, mirroring that same isNative split.
const SAVED_SONGS_KEY = "shm_anashid_saved_songs_v1";
const isNative = Capacitor.isNativePlatform();

export type SavedSong = Song & { savedAt: string };

async function storageGetRaw(): Promise<string | null> {
  if (isNative) {
    const { value } = await Preferences.get({ key: SAVED_SONGS_KEY });
    return value ?? null;
  }
  return localStorage.getItem(SAVED_SONGS_KEY);
}

async function storageSetRaw(value: string): Promise<void> {
  if (isNative) {
    await Preferences.set({ key: SAVED_SONGS_KEY, value });
    return;
  }
  localStorage.setItem(SAVED_SONGS_KEY, value);
}

export async function loadSavedSongs(): Promise<SavedSong[]> {
  try {
    const raw = await storageGetRaw();
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("[anachid] Failed to read saved songs:", err);
    return [];
  }
}

async function saveSongLocally(song: Song): Promise<void> {
  try {
    const current = await loadSavedSongs();
    const next = current.filter((s) => s.id !== song.id);
    next.push({ ...song, savedAt: new Date().toISOString() });
    await storageSetRaw(JSON.stringify(next));
  } catch (err) {
    console.error("[anachid] Failed to save song locally:", err);
    throw err instanceof Error ? err : new Error("تعذر الحفظ محليًا");
  }
}

// Matches the app's own Header/Footer (client/components/Header.tsx and
// Footer.tsx) instead of the page's old standalone purple-sheet look, so
// the downloaded/printed document reads as part of the same app rather
// than a disconnected one-off design.
const LOGO_URL =
  "https://cdn.builder.io/api/v1/image/assets%2F1f75f54747b54e29825eb23fdf70cfc1%2Fa8caeb8f3ae14cfe9ddb9534cad38297?format=webp&width=800&height=1200";

function downloadSongPdf(song: Song) {
  const escapeHtml = (value: string) => value.replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[char]!));
  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    alert("يرجى السماح بفتح النوافذ المنبثقة لتحميل PDF.");
    return;
  }
  const year = new Date().getFullYear();
  printWindow.document.write(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${escapeHtml(song.title)} - SHM</title><style>
    @page { size: A4; margin: 0; }
    * { box-sizing: border-box; } body { margin:0; color:#29213d; font-family:Tahoma,Arial,sans-serif; display:flex; flex-direction:column; min-height:100vh; }
    header.app-header { background:linear-gradient(to left, #dc2626, #6b3fa0); color:#fff; padding:16px; text-align:center; }
    header.app-header .brand { display:inline-flex; align-items:center; gap:12px; }
    header.app-header img { width:48px; height:48px; }
    header.app-header h1 { font-size:18px; margin:0; }
    header.app-header p { font-size:12px; margin:2px 0 0; color:#fecaca; }
    main { flex:1; padding:18mm 15mm; }
    .sheet { border:2px solid #6b3fa0; border-radius:18px; padding:18mm 15mm; }
    h2 { color:#5b2d91; text-align:center; font-size:25px; margin:0 0 30px; }
    .lyrics { white-space:pre-wrap; text-align:center; font-size:19px; line-height:2.15; font-weight:600; }
    footer.app-footer { background:#000; color:#fff; text-align:center; padding:18px 12px; font-size:11px; }
    footer.app-footer p { margin:4px 0; color:#9ca3af; }
    @media screen { body { background:#eee; } main { max-width:780px; margin:auto; width:100%; } .sheet { background:white; box-shadow:0 8px 30px #0002; } }
    @media print { header.app-header, footer.app-footer { -webkit-print-color-adjust:exact; print-color-adjust:exact; } }
  </style></head><body>
  <header class="app-header"><div class="brand"><img src="${LOGO_URL}" alt="شعار الكشفية الحسنية المغربية" /><div><h1>الكشفية الحسنية المغربية</h1><p>بوابة الأعضاء</p></div></div></header>
  <main><div class="sheet"><h2>${escapeHtml(song.title)}</h2><div class="lyrics">${escapeHtml(song.lyrics)}</div></div></main>
  <footer class="app-footer"><p>الأناشيد التربوية · الكشفية الحسنية المغربية</p><p>${year} © SHM — جميع الحقوق محفوظة</p></footer>
  <script>window.onload=()=>setTimeout(()=>window.print(),300);</script></body></html>`);
  printWindow.document.close();
}

export default function Anachid() {
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<number | null>(null);
  const [saving, setSaving] = useState<number | null>(null);
  const [saved, setSaved] = useState<number[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    loadSavedSongs().then((songsSaved) => setSaved(songsSaved.map((s) => s.id)));
  }, []);

  const filteredSongs = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    if (!term) return songs;
    return songs.filter((song) => song.title.toLocaleLowerCase().includes(term) || song.lyrics.toLocaleLowerCase().includes(term));
  }, [query]);

  const handleSave = async (song: Song) => {
    setSaving(song.id); setError("");
    try {
      await saveSongLocally(song);
      setSaved((current) => current.includes(song.id) ? current : [...current, song.id]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر الحفظ محليًا");
    } finally { setSaving(null); }
  };

  return (
    <Layout currentPage="anachid">
      <div dir="rtl" className="space-y-6 pb-12">
        <header className="rounded-2xl bg-gradient-to-l from-scout-purple to-purple-700 p-6 md:p-8 text-white shadow-md">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15"><BookOpen size={30} /></div>
            <div><p className="text-sm text-white/80">كراسة الأناشيد التربوية</p><h1 className="text-2xl md:text-3xl font-black">أناشيد كشفية</h1></div>
          </div>
          <p className="mt-4 leading-7 text-white/90">ابحث عن النشيد، افتح كلماته، أو احتفظ به على جهازك لتقرأه دون اتصال.</p>
        </header>

        <div className="relative">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ابحث عن نشيد أو كلمة من كلماته..." className="w-full rounded-xl border border-gray-200 bg-white py-3 pr-12 pl-4 shadow-sm outline-none focus:border-scout-purple focus:ring-2 focus:ring-scout-purple/20" />
        </div>

        <div className="flex items-center justify-between text-sm text-gray-500"><span>{filteredSongs.length} نشيد</span><span>اضغط على «فتح» لعرض الكلمات</span></div>
        {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

        <section className="space-y-3">
          {filteredSongs.map((song) => {
            const isOpen = expanded === song.id;
            return <article key={song.id} className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md">
              <div className="flex flex-col gap-4 p-4 md:flex-row md:items-center md:justify-between">
                <button type="button" onClick={() => setExpanded(isOpen ? null : song.id)} className="flex min-w-0 items-center gap-3 text-right">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-scout-purple/10 font-black text-scout-purple">{song.id}</span>
                  <span className="min-w-0 font-bold text-gray-800">{song.title}</span>
                  {isOpen ? <ChevronUp className="mr-auto shrink-0 text-scout-purple" size={19} /> : <ChevronDown className="mr-auto shrink-0 text-gray-400" size={19} />}
                </button>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 md:w-auto md:min-w-[490px]">
                  <button type="button" disabled={saving === song.id} onClick={() => handleSave(song)} className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-3 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60">
                    {saving === song.id ? <Loader2 size={16} className="animate-spin" /> : saved.includes(song.id) ? <CheckCircle2 size={16} /> : <Smartphone size={16} />}
                    {saved.includes(song.id) ? "محفوظ محليًا" : "إضافة للتخزين"}
                  </button>
                  <button type="button" onClick={() => downloadSongPdf(song)} className="inline-flex items-center justify-center gap-2 rounded-lg bg-scout-purple px-3 py-2.5 text-sm font-bold text-white transition hover:opacity-90">
                    <Download size={16} /> تحميل PDF
                  </button>
                  <button type="button" onClick={() => setExpanded(isOpen ? null : song.id)} className="inline-flex items-center justify-center gap-2 rounded-lg border border-scout-purple px-3 py-2.5 text-sm font-bold text-scout-purple transition hover:bg-purple-50">
                    <BookOpen size={16} /> {isOpen ? "إغلاق" : "فتح"}
                  </button>
                </div>
              </div>
              {isOpen && <div className="border-t border-purple-100 bg-purple-50/50 px-5 py-6">
                <h2 className="mb-4 text-center text-lg font-black text-scout-purple">{song.title}</h2>
                <p className="whitespace-pre-line text-center text-base font-semibold leading-9 text-gray-800">{song.lyrics}</p>
              </div>}
            </article>;
          })}
          {filteredSongs.length === 0 && <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center text-gray-500">لا توجد أناشيد مطابقة لبحثك.</div>}
        </section>
      </div>
    </Layout>
  );
}
