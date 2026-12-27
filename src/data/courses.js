// Each row pairs the same concept across courses. The final column uses Vietnamese orthography.
export const courses = {
  zh: { voice: 'zh-CN', name: '普通话', reading: 'Pinyin' },
  yue: { voice: 'yue-HK', name: '粵語', reading: 'Jyutping' },
  ja: { voice: 'ja-JP', name: '日本語', reading: 'Rōmaji' },
  ko: { voice: 'ko-KR', name: '한국어', reading: 'Romaja' },
  vi: { voice: 'vi-VN', name: 'Tiếng Việt' },
}

const units = {
  Greetings: [
    'Hello|你好/nǐ hǎo|你好/nei5 hou2|こんにちは/konnichiwa|안녕하세요/annyeonghaseyo|Xin chào',
    'Good morning|早上好/zǎoshang hǎo|早晨/zou2 san4|おはようございます/ohayō gozaimasu|좋은 아침이에요/joeun achimieyo|Chào buổi sáng',
    'Good night|晚安/wǎn’ān|早唞/zou2 tau2|おやすみなさい/oyasuminasai|안녕히 주무세요/annyeonghi jumuseyo|Chúc ngủ ngon',
    'Thank you (for a gift)|谢谢/xièxie|多謝/do1 ze6|ありがとうございます/arigatō gozaimasu|감사합니다/gamsahamnida|Cảm ơn',
    'Sorry|对不起/duìbuqǐ|對唔住/deoi3 m4 zyu6|ごめんなさい/gomen nasai|미안해요/mianhaeyo|Xin lỗi',
    'See you tomorrow|明天见/míngtiān jiàn|聽日見/ting1 jat6 gin3|また明日/mata ashita|내일 봐요/naeil bwayo|Hẹn gặp lại ngày mai',
    'Nice to meet you|很高兴认识你/hěn gāoxìng rènshi nǐ|好高興識到你/hou2 gou1 hing3 sik1 dou2 nei5|はじめまして/hajimemashite|만나서 반가워요/mannaseo bangawoyo|Rất vui được gặp bạn',
    'How are you?|你好吗？/nǐ hǎo ma|你好嗎？/nei5 hou2 maa3|お元気ですか？/ogenki desu ka|잘 지내세요?/jal jinaeseyo|Bạn khỏe không?',
  ],
  'Food and drink': [
    'Water|水/shuǐ|水/seoi2|水/mizu|물/mul|Nước',
    'Tea|茶/chá|茶/caa4|お茶/ocha|차/cha|Trà',
    'Coffee|咖啡/kāfēi|咖啡/gaa3 fe1|コーヒー/kōhī|커피/keopi|Cà phê',
    'Cooked rice|米饭/mǐfàn|飯/faan6|ご飯/gohan|밥/bap|Cơm',
    'Bread|面包/miànbāo|麵包/min6 baau1|パン/pan|빵/ppang|Bánh mì',
    'Apple|苹果/píngguǒ|蘋果/ping4 gwo2|りんご/ringo|사과/sagwa|Táo',
    'Milk|牛奶/niúnǎi|牛奶/ngau4 naai5|牛乳/gyūnyū|우유/uyu|Sữa',
    'Delicious!|好吃！/hǎochī|好食！/hou2 sik6|おいしい！/oishii|맛있어요!/masisseoyo|Ngon quá!',
  ],
  'Getting around': [
    'Train station|火车站/huǒchēzhàn|火車站/fo2 ce1 zaam6|駅/eki|기차역/gichayeok|Ga tàu',
    'Airport|机场/jīchǎng|機場/gei1 coeng4|空港/kūkō|공항/gonghang|Sân bay',
    'Hotel|酒店/jiǔdiàn|酒店/zau2 dim3|ホテル/hoteru|호텔/hotel|Khách sạn',
    'Left|左边/zuǒbian|左邊/zo2 bin1|左/hidari|왼쪽/oenjjok|Bên trái',
    'Right|右边/yòubian|右邊/jau6 bin1|右/migi|오른쪽/oreunjjok|Bên phải',
    'Go straight|直走/zhí zǒu|直行/zik6 haang4|まっすぐ行ってください/massugu itte kudasai|똑바로 가세요/ttokbaro gaseyo|Đi thẳng',
    'Where is the restroom?|洗手间在哪里？/xǐshǒujiān zài nǎlǐ|洗手間喺邊度？/sai2 sau2 gaan1 hai2 bin1 dou6|トイレはどこですか？/toire wa doko desu ka|화장실이 어디예요?/hwajangsiri eodiyeyo|Nhà vệ sinh ở đâu?',
    'How much is it?|多少钱？/duōshao qián|幾多錢？/gei2 do1 cin2|いくらですか？/ikura desu ka|얼마예요?/eolmayeyo|Bao nhiêu tiền?',
  ],
  'Everyday phrases': [
    'I understand.|我明白了。/wǒ míngbai le|我明喇。/ngo5 ming4 laa3|わかりました。/wakarimashita|알겠어요./algesseoyo|Tôi hiểu rồi.',
    'I don’t understand.|我不明白。/wǒ bù míngbai|我唔明。/ngo5 m4 ming4|わかりません。/wakarimasen|이해가 안 돼요./ihaega an dwaeyo|Tôi không hiểu.',
    'Please say that again.|请再说一遍。/qǐng zài shuō yí biàn|唔該再講一次。/m4 goi1 zoi3 gong2 jat1 ci3|もう一度言ってください。/mō ichido itte kudasai|다시 말해 주세요./dasi malhae juseyo|Xin nói lại.',
    'Please speak slowly.|请说慢一点。/qǐng shuō màn yìdiǎn|唔該講慢啲。/m4 goi1 gong2 maan6 di1|ゆっくり話してください。/yukkuri hanashite kudasai|천천히 말해 주세요./cheoncheonhi malhae juseyo|Xin nói chậm thôi.',
    'I’m hungry.|我饿了。/wǒ è le|我肚餓。/ngo5 tou5 ngo6|お腹がすきました。/onaka ga sukimashita|배고파요./baegopayo|Tôi đói.',
    'I’m tired.|我累了。/wǒ lèi le|我攰喇。/ngo5 gui6 laa3|疲れました。/tsukaremashita|피곤해요./pigonhaeyo|Tôi mệt.',
    'Please wait a moment.|请等一下。/qǐng děng yíxià|唔該等一陣。/m4 goi1 dang2 jat1 zan6|少し待ってください。/sukoshi matte kudasai|잠시만 기다려 주세요./jamsiman gidaryeo juseyo|Xin đợi một chút.',
    'Let’s go!|我们走吧！/wǒmen zǒu ba|我哋走啦！/ngo5 dei6 zau2 laa1|行きましょう！/ikimashō|가요!/gayo|Đi thôi!',
  ],
}

export const topics = Object.keys(units)
export const lessons = topics.map((topic) =>
  units[topic].map((row) => {
    const [en, ...forms] = row.split('|')
    return {
      en,
      ...Object.fromEntries(
        Object.keys(courses).map((code, i) => {
          const [term, reading] = forms[i].split('/')
          return [code, { term, reading }]
        }),
      ),
    }
  }),
)

export const studyLinks = [
  { label: 'Home', icon: 'home', to: '/home' },
  { label: 'Cards', icon: 'style', to: '/study/cards' },
  { label: 'Words', icon: 'menu_book', to: '/study/words' },
  { label: 'Practice', icon: 'quiz', to: '/study/practice' },
]
