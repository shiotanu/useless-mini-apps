import { FormEvent, ReactNode, useMemo, useState } from 'react';
import { Link, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom';

type MiniAppId =
  | 'void-button'
  | 'place-maker'
  | 'title-maker'
  | 'tiny-choice'
  | 'nothing-timer'
  | 'existence-report'
  | 'no-regret-diary'
  | 'cold-calendar'
  | 'oracle-gacha'
  | 'concept-converter';

type MiniApp = {
  id: MiniAppId;
  title: string;
  summary: string;
  color: string;
};

type ExistenceLog = {
  date: string;
  note: string;
  reply: string;
};

type DiaryEntry = {
  id: string;
  date: string;
  body: string;
  reply: string;
};

type CalendarPlan = {
  id: string;
  date: string;
  title: string;
  reply: string;
};

const miniApps: MiniApp[] = [
  {
    id: 'void-button',
    title: '虚無ボタン',
    summary: '押しても世界はほぼ変わりません。',
    color: 'mint',
  },
  {
    id: 'place-maker',
    title: '架空地名メーカー',
    summary: '行けそうで行けない地名を作ります。',
    color: 'apricot',
  },
  {
    id: 'title-maker',
    title: '無意味称号メーカー',
    summary: '名乗るほどでもない称号を授けます。',
    color: 'lilac',
  },
  {
    id: 'tiny-choice',
    title: 'どうでもいい二択',
    summary: '選んだあとも特に人生は進みません。',
    color: 'sky',
  },
  {
    id: 'nothing-timer',
    title: '何もしないタイマー',
    summary: '時間が過ぎるのを見届けるだけです。',
    color: 'olive',
  },
  {
    id: 'existence-report',
    title: '今日の存在報告',
    summary: '今日もいた、という事実を保存します。',
    color: 'rose',
  },
  {
    id: 'no-regret-diary',
    title: '反省しない日記',
    summary: '反省点を探さず、ただ記録します。',
    color: 'lemon',
  },
  {
    id: 'cold-calendar',
    title: '予定を応援しないカレンダー',
    summary: '予定に対して距離感のある一言を返します。',
    color: 'teal',
  },
  {
    id: 'oracle-gacha',
    title: '謎のお告げガチャ',
    summary: 'ありがたいのか怪しいのか不明です。',
    color: 'indigo',
  },
  {
    id: 'concept-converter',
    title: '概念変換機',
    summary: '概念を別のどうでもいい姿に変換します。',
    color: 'coral',
  },
];

const voidMessages = [
  '押されました。以上です。',
  'ほんの少しだけ空気が動いた気がします。',
  '虚無が深まりました。',
  'いまのクリックは記録するほどではありません。',
  'ボタン側も特に感想はないようです。',
  '世界線は据え置きです。',
];

const placePrefixes = ['雨後', 'うすら', '第七', '半端', 'ねむり', '北々', '余白', '遠慮', 'ぬるい', '紙片'];
const placeMiddles = ['丘', '谷', '浜', '町', '坂', '沼', '原', '橋', '横丁', '台'];
const placeSuffixes = ['入口', '三丁目', '跡地', '前', '裏', '中央', '新田', '温泉', '分室', '未満'];

const titleHeads = ['暫定', 'だいたい', '名ばかり', '午後の', '見習い', 'たまたま', '低温', '予備', 'そこそこ', '机上の'];
const titleJobs = ['余白管理人', '沈黙係', '角丸番長', '湿度監督', '予定保留士', '階段評論家', '曇天調整官'];
const titleTails = ['二級', '補佐', '見込み', '代理', '仮免', '準会員', '自称'];

const choiceQuestions = [
  ['左の靴下から履く', '右の靴下から履く'],
  ['ぬるいお茶', 'やや遠い椅子'],
  ['昨日のメモを見る', '明日のメモを忘れる'],
  ['角の丸い紙', '紙っぽい角'],
  ['開けたままのタブ', '閉じた気がするタブ'],
  ['小さなうなずき', '聞こえない返事'],
];

const choiceReplies = [
  'その選択、かなり普通です。',
  'どちらでもよかった可能性が濃厚です。',
  '決断力が、必要ない場面で発揮されました。',
  '今のところ宇宙から異議は来ていません。',
  'もう片方も少しだけ納得しています。',
];

const timerReplies = [
  '時間だけがきちんと働きました。',
  'お疲れさまです。特に成果はありません。',
  '何もしないことが完了しました。',
  '経過しました。経過以外はしていません。',
];

const existenceReplies = [
  '存在を確認しました。細部は保留です。',
  '本日の在籍感、そこそこあります。',
  'いました。これはかなり重要ではない記録です。',
  '存在報告を受理しました。返事は薄めです。',
];

const diaryReplies = [
  '反省点は見当たりません。探していないので。',
  '今日もだいたいそういう日でした。',
  '改善案は棚の上に置いておきました。',
  'このまま一旦、風通しだけ良くしておきます。',
];

const calendarReplies = [
  '予定さんには予定さんの都合があります。',
  '応援はしませんが、見失わない程度に置いておきます。',
  'その日になったら、その日です。',
  '予定としての形はしています。',
];

const prophecies = [
  '近いうちに、なくしたと思っていないものが見つかります。',
  '角を曲がる前に、角について考えるでしょう。',
  '湯気が出ているものには、少しだけ敬意を払うとよいです。',
  '未読のままでも、空は比較的広いです。',
  'あなたの机上に、静かな結論が座ります。',
  '今日のラッキー無関係は「薄い封筒」です。',
];

const prophecyGrades = ['小吉未満', '中くらいの予感', 'ほぼ気のせい', '謎レア', '生活感SSR'];

const conceptModes = [
  '駅名風',
  '料理名風',
  '会議名風',
  '昔話風',
  '家電の型番風',
];

const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];
const todayKey = () => new Date().toLocaleDateString('sv-SE');

function useLocalStorageState<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    const stored = window.localStorage.getItem(key);
    if (!stored) {
      return initialValue;
    }

    try {
      return JSON.parse(stored) as T;
    } catch {
      return initialValue;
    }
  });

  const setStoredValue = (nextValue: T | ((current: T) => T)) => {
    setValue((current) => {
      const resolved =
        typeof nextValue === 'function' ? (nextValue as (current: T) => T)(current) : nextValue;
      window.localStorage.setItem(key, JSON.stringify(resolved));
      return resolved;
    });
  };

  return [value, setStoredValue] as const;
}

function App() {
  return (
    <div className="app-shell">
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/apps/:appId" element={<MiniAppPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

function Header() {
  return (
    <header className="site-header">
      <Link to="/" className="brand" aria-label="ホームへ戻る">
        <span className="brand-mark" aria-hidden="true">
          無
        </span>
        <span>
          <strong>役に立たないミニアプリ集</strong>
          <small>ちゃんと作った、くだらない道具箱</small>
        </span>
      </Link>
    </header>
  );
}

function Home() {
  return (
    <section className="home">
      <div className="hero">
        <p className="eyebrow">10 tiny useless tools</p>
        <h1>押しても入力しても、だいたい何も解決しない。</h1>
        <p>
          でも、ほんの少しだけ楽しいかもしれないミニアプリを集めました。余白多めで、虚無も多めです。
        </p>
      </div>

      <div className="app-grid" aria-label="ミニアプリ一覧">
        {miniApps.map((app, index) => (
          <Link className={`app-card tone-${app.color}`} to={`/apps/${app.id}`} key={app.id}>
            <span className="app-number">{String(index + 1).padStart(2, '0')}</span>
            <h2>{app.title}</h2>
            <p>{app.summary}</p>
            <span className="card-action">開く</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function MiniAppPage() {
  const navigate = useNavigate();
  const { appId } = useParams();
  const app = miniApps.find((item) => item.id === appId);

  if (!app) {
    return <Navigate to="/" replace />;
  }

  return (
    <section className="tool-page">
      <button className="ghost-button" type="button" onClick={() => navigate('/')}>
        ホームへ戻る
      </button>
      <div className={`tool-heading tone-${app.color}`}>
        <p className="eyebrow">mini app</p>
        <h1>{app.title}</h1>
        <p>{app.summary}</p>
      </div>
      <div className="tool-surface">{renderMiniApp(app.id)}</div>
    </section>
  );
}

function renderMiniApp(id: MiniAppId): ReactNode {
  switch (id) {
    case 'void-button':
      return <VoidButton />;
    case 'place-maker':
      return <PlaceMaker />;
    case 'title-maker':
      return <TitleMaker />;
    case 'tiny-choice':
      return <TinyChoice />;
    case 'nothing-timer':
      return <NothingTimer />;
    case 'existence-report':
      return <ExistenceReport />;
    case 'no-regret-diary':
      return <NoRegretDiary />;
    case 'cold-calendar':
      return <ColdCalendar />;
    case 'oracle-gacha':
      return <OracleGacha />;
    case 'concept-converter':
      return <ConceptConverter />;
  }
}

function ResultBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="result-box" aria-live="polite">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function VoidButton() {
  const [count, setCount] = useLocalStorageState('void-button-count', 0);
  const message = useMemo(() => voidMessages[count % voidMessages.length], [count]);

  return (
    <div className="tool-stack compact">
      <button className="primary-button giant" type="button" onClick={() => setCount(count + 1)}>
        虚無を押す
      </button>
      <ResultBox label={`${count}回ぶんの虚無`} value={message} />
    </div>
  );
}

function PlaceMaker() {
  const [place, setPlace] = useState('まだ地図に載っていません');

  const makePlace = () => {
    setPlace(`${pick(placePrefixes)}${pick(placeMiddles)}${pick(placeSuffixes)}`);
  };

  return (
    <div className="tool-stack compact">
      <button className="primary-button" type="button" onClick={makePlace}>
        地名を生成
      </button>
      <ResultBox label="本日の未踏地" value={place} />
    </div>
  );
}

function TitleMaker() {
  const [name, setName] = useState('');
  const [title, setTitle] = useState('まだ授与されていません');

  const makeTitle = () => {
    const displayName = name.trim() || 'あなた';
    setTitle(`${displayName}、${pick(titleHeads)}${pick(titleJobs)} ${pick(titleTails)}`);
  };

  return (
    <div className="tool-stack">
      <label>
        呼び名
        <input value={name} onChange={(event) => setName(event.target.value)} placeholder="例: 山田" />
      </label>
      <button className="primary-button" type="button" onClick={makeTitle}>
        称号を授かる
      </button>
      <ResultBox label="無意味称号" value={title} />
    </div>
  );
}

function TinyChoice() {
  const [question, setQuestion] = useState(() => pick(choiceQuestions));
  const [answer, setAnswer] = useState('まだ迷っていて大丈夫です');

  const choose = (choice: string) => {
    setAnswer(`${choice}。${pick(choiceReplies)}`);
  };

  return (
    <div className="tool-stack compact">
      <div className="choice-pair">
        {question.map((choice) => (
          <button className="choice-button" type="button" onClick={() => choose(choice)} key={choice}>
            {choice}
          </button>
        ))}
      </div>
      <button className="ghost-button inline" type="button" onClick={() => setQuestion(pick(choiceQuestions))}>
        別の二択
      </button>
      <ResultBox label="判定" value={answer} />
    </div>
  );
}

function NothingTimer() {
  const [seconds, setSeconds] = useState(10);
  const [remaining, setRemaining] = useState(0);
  const [message, setMessage] = useState('まだ何もしていません');

  const start = () => {
    setRemaining(seconds);
    setMessage('何もしない時間が始まりました');

    let current = seconds;
    const timerId = window.setInterval(() => {
      current -= 1;
      setRemaining(Math.max(current, 0));

      if (current <= 0) {
        window.clearInterval(timerId);
        setMessage(pick(timerReplies));
      }
    }, 1000);
  };

  return (
    <div className="tool-stack compact">
      <label>
        何もしない秒数
        <input
          min="3"
          max="60"
          type="number"
          value={seconds}
          onChange={(event) => setSeconds(Number(event.target.value))}
        />
      </label>
      <button className="primary-button" type="button" onClick={start}>
        何もしない
      </button>
      <div className="timer-face">{remaining > 0 ? remaining : '完'}</div>
      <ResultBox label="結果" value={message} />
    </div>
  );
}

function ExistenceReport() {
  const [note, setNote] = useState('');
  const [logs, setLogs] = useLocalStorageState<ExistenceLog[]>('existence-logs', []);
  const latest = logs[0]?.reply ?? 'まだ本日の存在は未確認です';

  const report = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const reply = pick(existenceReplies);
    setLogs([{ date: todayKey(), note: note.trim() || '特記事項なし', reply }, ...logs].slice(0, 7));
    setNote('');
  };

  return (
    <form className="tool-stack" onSubmit={report}>
      <label>
        今日の存在メモ
        <input value={note} onChange={(event) => setNote(event.target.value)} placeholder="例: 机の前にいた" />
      </label>
      <button className="primary-button" type="submit">
        存在を報告
      </button>
      <ResultBox label="受理結果" value={latest} />
      <HistoryList
        empty="まだ記録がありません"
        items={logs.map((log) => `${log.date}: ${log.note} / ${log.reply}`)}
      />
    </form>
  );
}

function NoRegretDiary() {
  const [body, setBody] = useState('');
  const [entries, setEntries] = useLocalStorageState<DiaryEntry[]>('no-regret-diary', []);

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!body.trim()) {
      return;
    }

    const entry: DiaryEntry = {
      id: crypto.randomUUID(),
      date: todayKey(),
      body: body.trim(),
      reply: pick(diaryReplies),
    };
    setEntries([entry, ...entries].slice(0, 8));
    setBody('');
  };

  return (
    <form className="tool-stack" onSubmit={save}>
      <label>
        日記
        <textarea
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder="反省しなくてよい内容を書きます"
        />
      </label>
      <button className="primary-button" type="submit">
        反省せず保存
      </button>
      <HistoryList
        empty="まだ日記がありません"
        items={entries.map((entry) => `${entry.date}: ${entry.body} / ${entry.reply}`)}
      />
    </form>
  );
}

function ColdCalendar() {
  const [date, setDate] = useState(todayKey());
  const [title, setTitle] = useState('');
  const [plans, setPlans] = useLocalStorageState<CalendarPlan[]>('cold-calendar-plans', []);

  const addPlan = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim()) {
      return;
    }

    const plan: CalendarPlan = {
      id: crypto.randomUUID(),
      date,
      title: title.trim(),
      reply: pick(calendarReplies),
    };
    setPlans([plan, ...plans].slice(0, 10));
    setTitle('');
  };

  return (
    <form className="tool-stack" onSubmit={addPlan}>
      <div className="form-row">
        <label>
          日付
          <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </label>
        <label>
          予定
          <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="例: そこそこの用事" />
        </label>
      </div>
      <button className="primary-button" type="submit">
        応援せず追加
      </button>
      <HistoryList
        empty="まだ予定がありません"
        items={plans.map((plan) => `${plan.date}: ${plan.title} / ${plan.reply}`)}
      />
    </form>
  );
}

function OracleGacha() {
  const [result, setResult] = useState('引く前から、すでに少し謎です');

  const pull = () => {
    setResult(`${pick(prophecyGrades)}: ${pick(prophecies)}`);
  };

  return (
    <div className="tool-stack compact">
      <button className="primary-button giant" type="button" onClick={pull}>
        お告げを引く
      </button>
      <ResultBox label="お告げ" value={result} />
    </div>
  );
}

function ConceptConverter() {
  const [concept, setConcept] = useState('');
  const [mode, setMode] = useState(conceptModes[0]);
  const [result, setResult] = useState('まだ概念のままです');

  const convert = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = concept.trim() || '未入力';
    const converted = {
      駅名風: `${text}中央前`,
      料理名風: `${text}の余熱あえ`,
      会議名風: `第3回 ${text} の扱いを考える会`,
      昔話風: `むかしむかし、${text} が少しだけありました`,
      家電の型番風: `${text.toUpperCase()}-NU-204`,
    }[mode];

    setResult(converted ?? `${text}らしきもの`);
  };

  return (
    <form className="tool-stack" onSubmit={convert}>
      <label>
        変換したい概念
        <input
          value={concept}
          onChange={(event) => setConcept(event.target.value)}
          placeholder="例: やる気"
        />
      </label>
      <label>
        変換方式
        <select value={mode} onChange={(event) => setMode(event.target.value)}>
          {conceptModes.map((item) => (
            <option value={item} key={item}>
              {item}
            </option>
          ))}
        </select>
      </label>
      <button className="primary-button" type="submit">
        概念を変換
      </button>
      <ResultBox label="変換結果" value={result} />
    </form>
  );
}

function HistoryList({ empty, items }: { empty: string; items: string[] }) {
  if (items.length === 0) {
    return <p className="empty-text">{empty}</p>;
  }

  return (
    <ul className="history-list">
      {items.map((item, index) => (
        <li key={`${item}-${index}`}>{item}</li>
      ))}
    </ul>
  );
}

export default App;
