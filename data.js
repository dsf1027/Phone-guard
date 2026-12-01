// What the app checks. Plain data, no DOM.
//
// Each item says HOW SURE the instructions are:
//   basis "official" - the service and where to apply were confirmed in government / operator material
//   basis "guide"    - taken from news and how-to articles, or general knowledge of the phone's settings;
//                      menu names move around, so the text tells people to use the in-app search
// CHECKED is the date the instructions were last looked up. Steps may change after it.
export const CHECKED = "2026-12-01";

export const CARRIERS = [
  { id: "skt", name: "SKT", app: "T world 앱" },
  { id: "kt", name: "KT", app: "마이케이티 앱" },
  { id: "lgu", name: "LG U+", app: "U+one 앱" },
  { id: "mvno", name: "알뜰폰", app: "가입한 알뜰폰 회사의 앱·홈페이지·고객센터" },
];
export const SYSTEMS = [{ id: "android", name: "안드로이드" }, { id: "ios", name: "아이폰" }];

export const GROUPS = [
  { id: "telecom", name: "통신사", emoji: "📶" },
  { id: "money", name: "금융", emoji: "🏦" },
  { id: "account", name: "계정", emoji: "🔑" },
  { id: "device", name: "기기", emoji: "📱" },
  { id: "habit", name: "습관", emoji: "🧠" },
];

// weight: 3 = 꼭 하기, 2 = 권장, 1 = 하면 좋음
// steps: array, or { skt, kt, lgu, mvno } / { android, ios } when it differs
export const ITEMS = [
  {
    id: "micropay", group: "telecom", weight: 3, basis: "guide",
    title: "휴대폰 소액결제 차단 또는 한도 낮추기",
    why: "스미싱이나 해킹으로 내 번호가 도용되면 휴대폰 요금으로 상품권 등이 결제될 수 있어요. 쓰지 않는다면 아예 막아 두는 것이 가장 안전합니다.",
    steps: {
      skt: ["T world 앱에서 '소액결제'를 검색합니다.", "쓰지 않으면 '이용 제한(차단)', 쓴다면 월 한도를 필요한 만큼만 낮춥니다.", "앱이 어렵다면 휴대폰에서 114로 전화해 '소액결제 차단'을 요청합니다."],
      kt: ["마이케이티 앱에서 '소액결제'를 검색합니다.", "쓰지 않으면 차단, 쓴다면 월 한도를 필요한 만큼만 낮춥니다.", "앱이 어렵다면 휴대폰에서 114로 전화해 '소액결제 차단'을 요청합니다."],
      lgu: ["U+one 앱에서 '휴대폰 결제'를 검색합니다.", "쓰지 않으면 차단, 쓴다면 월 한도를 필요한 만큼만 낮춥니다.", "앱이 어렵다면 휴대폰에서 114로 전화해 '휴대폰결제 차단'을 요청합니다."],
      mvno: ["알뜰폰은 회사마다 소액결제 지원 여부와 메뉴가 다릅니다.", "가입한 알뜰폰 회사의 앱·홈페이지에서 '소액결제'를 찾거나 고객센터에 '소액결제 차단'을 요청합니다."],
    },
    note: "한도를 낮추는 것과 차단은 다릅니다. 한 번 차단하면 다시 쓰려 할 때 본인 확인이 필요할 수 있어요.",
    links: [],
  },
  {
    id: "usim", group: "telecom", weight: 3, basis: "guide",
    title: "유심보호서비스 가입",
    why: "내 유심 정보가 복제되어 다른 기기에서 내 번호로 쓰이는 것을 막아 주는 무료 부가서비스입니다.",
    steps: {
      skt: ["T world 앱에서 '유심보호서비스'를 검색해 가입합니다(무료).", "이미 가입되어 있는지는 부가서비스 목록에서 확인합니다."],
      kt: ["마이케이티 앱에서 '유심보호서비스'를 검색해 가입합니다(무료).", "비슷한 이름의 예전 상품이 보일 수 있으니, 부가서비스 목록에서 현재 가입된 이름을 확인합니다."],
      lgu: ["U+one 앱에서 '유심보호서비스'를 검색해 가입합니다(무료).", "이미 가입되어 있는지는 부가서비스 목록에서 확인합니다."],
      mvno: ["통신 3사 앱이 아니라, 가입한 알뜰폰 회사의 앱·홈페이지·고객센터에서 '유심보호서비스'를 신청합니다."],
    },
    note: "해외 로밍이나 기기 변경을 앞두고 있다면, 가입 상태에서 가능한지 통신사 안내를 먼저 확인하세요.",
    links: [],
  },
  {
    id: "msafer", group: "telecom", weight: 3, basis: "official",
    title: "내 명의 휴대폰 조회 + 새 개통 막기 (엠세이퍼)",
    why: "나도 모르게 내 이름으로 개통된 휴대폰(대포폰)이 있는지 확인하고, 앞으로 새로 개통되지 않게 막아 둘 수 있습니다.",
    steps: ["PASS 앱에서 '명의도용방지'를 검색하거나, PC에서 주소창에 msafer.or.kr 을 직접 입력해 들어갑니다.", "'가입사실현황조회'로 내 명의 회선을 확인합니다. 모르는 회선이 있으면 해당 통신사에 바로 문의합니다.", "'가입제한서비스'를 따로 신청합니다. 조회만으로는 새 개통이 막히지 않습니다."],
    note: "가입제한을 걸어 두면 내가 새로 개통·번호이동·기기변경을 할 때 먼저 해제해야 합니다. 문자로 온 링크나 이름만 비슷한 앱으로는 들어가지 마세요.",
    links: [{ label: "엠세이퍼 (msafer.or.kr)", url: "https://www.msafer.or.kr/" }],
  },
  {
    id: "spam", group: "telecom", weight: 1, basis: "guide",
    title: "통신사 스팸 차단 서비스 켜기",
    why: "스미싱 문자가 덜 오면 실수로 누를 일도 줄어듭니다.",
    steps: { skt: ["T world 앱에서 '스팸'을 검색해 무료 스팸 차단 부가서비스가 있는지 확인하고 가입합니다."], kt: ["마이케이티 앱에서 '스팸'을 검색해 무료 스팸 차단 부가서비스가 있는지 확인하고 가입합니다."], lgu: ["U+one 앱에서 '스팸'을 검색해 무료 스팸 차단 부가서비스가 있는지 확인하고 가입합니다."], mvno: ["가입한 알뜰폰 회사에 스팸 차단 부가서비스가 있는지 문의합니다."] },
    note: "서비스 이름과 제공 여부는 통신사마다 다릅니다. 유료 상품과 헷갈리지 않게 요금을 확인하세요.",
    links: [],
  },
  {
    id: "loanblock", group: "money", weight: 3, basis: "official",
    title: "여신거래 안심차단 신청",
    why: "내 정보를 훔친 사람이 내 이름으로 대출을 받거나 카드를 발급받는 것을 미리 막습니다. 신용대출, 카드론, 신용카드 발급 같은 새 여신거래가 차단됩니다.",
    steps: ["거래하는 은행 등 금융회사 영업점에 방문해 '여신거래 안심차단'을 신청합니다.", "금융회사 앱에서 비대면 신청을 받는 곳도 있으니, 쓰는 은행 앱에서 '안심차단'을 검색해 봅니다.", "신청 내역은 한국신용정보원 크레딧포유(credit4u.or.kr)에서 확인할 수 있습니다."],
    note: "차단 중에는 나도 새 대출이나 카드 발급을 받을 수 없습니다. 필요할 때 해제하고 다시 신청하면 됩니다.",
    links: [{ label: "크레딧포유 (credit4u.or.kr)", url: "https://www.credit4u.or.kr/" }],
  },
  {
    id: "acctblock", group: "money", weight: 3, basis: "official",
    title: "비대면 계좌개설 안심차단 신청",
    why: "내 이름으로 모르는 입출금 계좌가 비대면으로 만들어져 범죄에 쓰이는 것을 막습니다.",
    steps: ["금융결제원 '어카운트인포' 앱이나 쓰는 은행 앱에서 '비대면 계좌개설 안심차단'을 찾습니다.", "약관 동의 → 주의사항 확인 → 신청서 확인과 전자서명 순서로 신청합니다.", "영업점에 방문해서 신청할 수도 있습니다."],
    note: "차단 중에는 나도 비대면으로 새 계좌를 만들 수 없습니다. 필요할 때 해제하면 됩니다.",
    links: [{ label: "계좌정보통합관리 (payinfo.or.kr)", url: "https://www.payinfo.or.kr/" }],
  },
  {
    id: "accounts", group: "money", weight: 2, basis: "official",
    title: "내 이름으로 된 계좌 한 번에 확인",
    why: "모르는 계좌가 있는지, 잊고 있던 계좌가 있는지 확인합니다. 사고가 났을 때 내 계좌를 한꺼번에 지급정지하는 메뉴도 여기 있으니 위치를 알아 두세요.",
    steps: ["어카운트인포 앱 또는 payinfo.or.kr 에 들어가 본인 인증을 합니다.", "내 계좌 목록을 확인하고, 모르는 계좌가 있으면 해당 금융회사에 문의합니다.", "'본인계좌 지급정지' 메뉴가 어디 있는지 한 번 봐 둡니다."],
    links: [{ label: "계좌정보통합관리 (payinfo.or.kr)", url: "https://www.payinfo.or.kr/" }],
  },
  {
    id: "leak", group: "account", weight: 3, basis: "official",
    title: "내 아이디·비밀번호 유출 여부 조회 (털린 내 정보 찾기)",
    why: "개인정보보호위원회와 한국인터넷진흥원이 운영하는 서비스로, 내 계정 정보가 불법 유통된 적이 있는지 확인할 수 있습니다.",
    steps: ["kidc.eprivacy.go.kr 에 들어가 '유출 여부 조회하기'를 누릅니다.", "이메일 인증을 한 뒤, 자주 쓰는 아이디와 비밀번호(또는 이메일 주소)를 입력해 조회합니다.", "유출 이력이 나오면 그 비밀번호를 쓰는 모든 사이트의 비밀번호를 바꾸고 2단계 인증을 켭니다."],
    links: [{ label: "털린 내 정보 찾기 (kidc.eprivacy.go.kr)", url: "https://kidc.eprivacy.go.kr/" }],
  },
  {
    id: "twofactor", group: "account", weight: 3, basis: "guide",
    title: "주요 계정 2단계 인증 켜기",
    why: "비밀번호가 새어 나가도, 내 폰에서 한 번 더 확인해야 로그인되게 합니다. 구글(또는 애플), 카카오, 네이버처럼 다른 서비스 로그인에 쓰이는 계정이 가장 중요합니다.",
    steps: {
      android: ["구글: 설정 → Google → 'Google 계정 관리' → 보안 → '2단계 인증'을 켭니다.", "카카오: 카카오톡 설정 → 카카오계정 → '2단계 인증'을 켭니다.", "네이버: 네이버 앱 → 내 정보 → 보안 설정 → '2단계 인증'을 켭니다."],
      ios: ["애플: 설정 → 맨 위 내 이름 → '로그인 및 보안'에서 '이중 인증'이 켜져 있는지 확인합니다.", "구글 계정을 쓴다면 myaccount.google.com 의 '보안'에서 '2단계 인증'을 켭니다.", "카카오: 카카오톡 설정 → 카카오계정 → '2단계 인증'을 켭니다.", "네이버: 네이버 앱 → 내 정보 → 보안 설정 → '2단계 인증'을 켭니다."],
    },
    note: "메뉴 이름은 앱 버전에 따라 조금 다를 수 있습니다. 보이지 않으면 설정 안에서 '2단계'를 검색하세요.",
    links: [{ label: "Google 보안 진단", url: "https://myaccount.google.com/security-checkup" }],
  },
  {
    id: "password", group: "account", weight: 2, basis: "guide",
    title: "같은 비밀번호 돌려쓰지 않기",
    why: "한 곳에서 유출된 비밀번호로 다른 사이트까지 뚫리는 일이 가장 흔합니다.",
    steps: ["이메일, 은행·결제, 카카오·네이버 계정부터 서로 다른 비밀번호로 바꿉니다.", "외우기 어렵다면 폰에 내장된 비밀번호 관리 기능(구글 비밀번호 관리자, 아이폰 '암호')을 씁니다."],
    links: [],
  },
  {
    id: "unused", group: "account", weight: 1, basis: "official",
    title: "안 쓰는 사이트 탈퇴하기",
    why: "가입만 해 두고 잊은 사이트가 해킹되면 내 정보도 함께 새어 나갑니다. 개인정보보호위원회도 쓰지 않는 계정은 탈퇴하라고 권고합니다.",
    steps: ["'e프라이버시 클린서비스'(eprivacy.go.kr)에서 본인 확인으로 가입된 사이트를 조회합니다.", "쓰지 않는 사이트는 탈퇴(삭제)를 신청합니다."],
    links: [{ label: "e프라이버시 클린서비스 (eprivacy.go.kr)", url: "https://www.eprivacy.go.kr/" }],
  },
  {
    id: "lock", group: "device", weight: 3, basis: "guide",
    title: "화면 잠금 설정",
    why: "폰을 잃어버렸을 때 문자 인증, 간편결제, 메신저가 그대로 열리지 않게 하는 첫 번째 방어입니다.",
    steps: { android: ["설정 → '잠금화면'(또는 '보안')에서 PIN·패턴·비밀번호와 지문을 설정합니다.", "'1234'나 생일 같은 쉬운 번호는 피합니다."], ios: ["설정 → 'Face ID 및 암호'(또는 'Touch ID 및 암호')에서 암호를 설정합니다.", "'1234'나 생일 같은 쉬운 번호는 피합니다."] },
    links: [],
  },
  {
    id: "update", group: "device", weight: 2, basis: "guide",
    title: "운영체제와 앱 최신 업데이트",
    why: "업데이트에는 알려진 보안 구멍을 막는 수정이 들어 있습니다.",
    steps: { android: ["설정 → '소프트웨어 업데이트'에서 최신인지 확인합니다.", "Play 스토어 → 프로필 → '앱 및 기기 관리'에서 앱을 업데이트합니다."], ios: ["설정 → 일반 → '소프트웨어 업데이트'에서 최신인지 확인하고 자동 업데이트를 켭니다."] },
    links: [],
  },
  {
    id: "findmy", group: "device", weight: 2, basis: "guide",
    title: "분실했을 때 찾기·잠그기 기능 켜기",
    why: "폰을 잃어버렸을 때 위치를 확인하고, 멀리서 잠그거나 내용을 지울 수 있습니다.",
    steps: { android: ["설정에서 '내 기기 찾기'를 검색해 켭니다.", "다른 기기에서 google.com/android/find 로 내 폰이 보이는지 한 번 확인해 둡니다."], ios: ["설정 → 맨 위 내 이름 → '나의 찾기' → '나의 iPhone 찾기'를 켭니다."] },
    links: [{ label: "Google 내 기기 찾기", url: "https://www.google.com/android/find" }],
  },
  {
    id: "unknownapps", group: "device", weight: 3, basis: "guide", only: "android",
    title: "출처를 알 수 없는 앱 설치 막기 + Play 프로텍트",
    why: "스미싱의 대부분은 문자 링크로 가짜 앱(apk)을 깔게 만드는 방식입니다. 설치 권한을 꺼 두면 실수로 눌러도 깔리지 않습니다.",
    steps: ["설정에서 '출처를 알 수 없는 앱 설치'를 검색합니다.", "브라우저, 메신저, 문자 앱의 허용이 모두 꺼져 있는지 확인합니다.", "Play 스토어 → 프로필 → 'Play 프로텍트'에서 검사가 켜져 있는지 확인합니다."],
    note: "이 앱처럼 직접 받은 apk를 설치하려고 허용을 켰다면, 설치가 끝난 뒤 다시 꺼 두세요.",
    links: [],
  },
  {
    id: "simpin", group: "device", weight: 1, basis: "guide",
    title: "유심(SIM) 잠금 PIN 설정",
    why: "폰을 잃어버렸을 때 유심만 빼서 다른 폰에 꽂아 인증 문자를 받는 것을 막습니다.",
    steps: { android: ["설정에서 'SIM 카드 잠금'을 검색해 켜고 PIN을 바꿉니다."], ios: ["설정 → 셀룰러 → 'SIM PIN'을 켜고 PIN을 바꿉니다."] },
    note: "PIN을 3번 틀리면 유심이 잠기고, 풀려면 통신사에서 받는 PUK 번호가 필요합니다. 처음 PIN은 통신사마다 다르니 모르면 통신사에 먼저 확인하세요. 추측으로 입력하지 마세요.",
    links: [],
  },
  {
    id: "links", group: "habit", weight: 3, basis: "guide",
    title: "문자·메신저로 온 링크는 누르지 않기",
    why: "택배, 과태료, 부고, 청첩장, 지원금 안내를 가장한 링크가 가장 흔한 수법입니다.",
    steps: ["링크를 누르는 대신, 해당 기관의 공식 앱을 열거나 주소를 직접 입력해 들어갑니다.", "링크가 앱 설치를 요구하면 무조건 취소합니다.", "수상한 문자는 문자 앱의 '스팸 신고' 기능으로 신고합니다."],
    links: [],
  },
  {
    id: "remote", group: "habit", weight: 3, basis: "guide",
    title: "전화로 시키는 앱 설치·원격제어는 거절하기",
    why: "검찰·경찰·금융감독원·은행은 전화로 앱 설치나 송금, 원격제어를 요구하지 않습니다.",
    steps: ["그런 전화를 받으면 일단 끊고, 기관 대표번호를 직접 찾아 다시 걸어 확인합니다.", "가족을 사칭해 '폰이 고장 났다'며 인증번호나 신분증 사진을 달라는 메시지도 같은 수법입니다."],
    links: [],
  },
];

// When something already went wrong: what to do, in order.
export const EMERGENCY = [
  {
    id: "phishing", title: "보이스피싱·스미싱으로 돈을 보냈다", emoji: "🚨",
    steps: [
      { text: "바로 112에 신고합니다. 신고 접수와 계좌 지급정지 요청을 한 번에 처리해 줍니다.", tel: "112" },
      { text: "돈을 보낸 은행 고객센터에도 전화해 지급정지를 요청합니다." },
      { text: "계좌정보통합관리(payinfo.or.kr)의 '본인계좌 지급정지'로 내 다른 계좌도 막습니다.", url: "https://www.payinfo.or.kr/" },
      { text: "금융 피해 상담은 금융감독원 1332에서 받을 수 있습니다.", tel: "1332" },
    ],
  },
  {
    id: "clicked", title: "수상한 링크를 눌렀다 / 모르는 앱이 깔렸다", emoji: "🪝",
    steps: [
      { text: "비행기 모드를 켜서 통신을 끊습니다." },
      { text: "방금 깔린 앱을 지웁니다. 지워지지 않으면 서비스센터에 가져갑니다." },
      { text: "다른 기기에서 은행·이메일·메신저 비밀번호를 바꿉니다." },
      { text: "통신사(휴대폰에서 114)에 소액결제 내역 확인과 차단을 요청합니다.", tel: "114" },
      { text: "해킹·개인정보 침해 상담은 한국인터넷진흥원 118입니다.", tel: "118" },
    ],
  },
  {
    id: "lost", title: "폰을 잃어버렸다", emoji: "📵",
    steps: [
      { text: "다른 기기에서 '내 기기 찾기'(안드로이드) 또는 '나의 찾기'(아이폰)로 위치를 보고 원격으로 잠급니다.", url: "https://www.google.com/android/find" },
      { text: "통신사 고객센터에 분실 신고를 해서 통화·문자·소액결제를 정지합니다." },
      { text: "간편결제와 카드사에 분실 신고를 하고, 주요 계정 비밀번호를 바꿉니다." },
    ],
  },
  {
    id: "identity", title: "내 이름으로 모르는 개통·대출이 생겼다", emoji: "🪪",
    steps: [
      { text: "엠세이퍼(msafer.or.kr)에서 내 명의 회선을 조회하고 가입제한을 겁니다.", url: "https://www.msafer.or.kr/" },
      { text: "해당 통신사·금융회사에 명의도용 사실을 알리고 해지와 피해 접수를 요청합니다." },
      { text: "경찰에 신고합니다.", tel: "112" },
      { text: "여신거래 안심차단과 비대면 계좌개설 안심차단을 신청해 추가 피해를 막습니다." },
    ],
  },
];

// Hosts the app is allowed to link to.
export const LINK_HOSTS = ["www.msafer.or.kr", "www.credit4u.or.kr", "www.payinfo.or.kr", "kidc.eprivacy.go.kr", "www.eprivacy.go.kr", "myaccount.google.com", "www.google.com"];
