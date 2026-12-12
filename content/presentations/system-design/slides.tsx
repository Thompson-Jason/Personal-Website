import { Architecture } from "./Architecture";
import { useContext } from "react";
import { Cover, Rows, Table, Flow, Code, Demo, type SlideData } from "@/components/presentations/slides";
import {
  ArrowRight,
  ArrowUp,
  BookOpen,
  CircleCheck,
  CodeXml,
  LockKeyhole,
  Database,
  Gauge,
  Inbox,
  ListChecks,
  Monitor,
  RotateCcw,
  Search,
  Server,
  ShieldCheck,
  Users,
  Zap,
} from "lucide-react";

const race = [
  ["Ready", "Ready", "One seat left. Both students click Enroll."],
  ["Reads 1 seat", "Reads 1 seat", "Both requests pass the availability check."],
  ["Enrolled", "Saw 1 seat", "Maya gets the seat. Leo’s request still uses the old count."],
  ["Enrolled", "Enrolled", "Two students got one seat. Both checked before either took it."],
];

function Race() {
  const { step, advance } = useContext(Demo);
  const [maya, leo, explanation] = race[step];
  return (
    <div className="race">
      <div className="pair">
        {[
          ["Maya", maya],
          ["Leo", leo],
        ].map(([name, value]) => (
          <div key={name} className="panel student flex items-center">
            <span className="avatar">{name[0]}</span>
            <div>
              <p>{name}</p>
              <h3>{value}</h3>
            </div>
          </div>
        ))}
      </div>
      <div className="race-controls flex items-center justify-between">
        <p aria-live="polite" className={step === 3 ? "warning" : ""}>
          {explanation}
        </p>
        <button type="button" className="action flex items-center justify-center" onClick={advance}>
          {["Read seats", "Enroll Maya", "Enroll Leo", "Run again"][step]}
          {step === 3 ? <RotateCcw size="1.1em" /> : <ArrowRight size="1.1em" />}
        </button>
      </div>
    </div>
  );
}

// The first enrollment row (42, 23) is highlighted in all three tables to show how they link.
const tables = [
  {
    name: "Students",
    columns: ["id", "name"],
    rows: [
      ["42", "Maya"],
      ["43", "Leo"],
    ],
    linked: ["42"],
  },
  {
    name: "Sections",
    columns: ["id", "class", "seats"],
    rows: [
      ["23", "SPAN 101", "12"],
      ["17", "CMSC 201", "1"],
    ],
    linked: ["23"],
  },
  {
    name: "Enrollments",
    columns: ["student id", "section id"],
    rows: [
      ["42", "23"],
      ["43", "23"],
    ],
    linked: ["42", "23"],
  },
];

function DataModel() {
  return (
    <>
      <div className="metrics">
        {tables.map(({ name, columns, rows, linked }) => (
          <div key={name} className="panel table-wrap">
            <table className="[&_td]:!py-[.45em] [&_th]:!py-[.45em] [@media(max-height:600px)]:[&_td]:!py-[.2em] [@media(max-height:600px)]:[&_th]:!py-[.2em]">
              <caption className="pb-[.4em] text-left font-semibold">{name} table</caption>
              <thead>
                <tr>
                  {columns.map((column) => (
                    <th key={column}>{column}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={row.join()}>
                    {row.map((cell, column) => (
                      <td key={columns[column]}>
                        {i === 0 && linked.includes(cell) ? (
                          <strong className="underline decoration-2 underline-offset-4">{cell}</strong>
                        ) : (
                          cell
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
      <p className="caption">Enrollment 42 → 23 means Maya is in SPAN 101.</p>
    </>
  );
}

const scalingChoices = [
  [
    ArrowUp,
    "Vertical scaling",
    "Get a bigger server. It’s simple, but there’s a size limit and one failure still stops the app.",
  ],
  [
    ArrowRight,
    "Horizontal scaling",
    "Add more servers. There’s more room to grow, but requests have to be shared between them.",
  ],
] as const;

function ScalingChoices() {
  const { step } = useContext(Demo);
  return (
    <div className="pair">
      {scalingChoices.map(([Icon, name, text], i) => (
        <div key={name} className="panel feature" style={{ visibility: step > i ? undefined : "hidden" }}>
          <Icon className="symbol" />
          <h3>{name}</h3>
          <p>{text}</p>
        </div>
      ))}
    </div>
  );
}

export const slides: SlideData[] = [
  {
    section: "Guest lecture",
    title: "From Code to Systems",
    minutes: 1,
    layout: "cover",
    notes:
      "Registration opens at 8 a.m. Today you’re the engineering team. By the end, you’ll be able to sketch a design, trace a student’s request, and explain why each part is worth its cost. No coding experience required.",
    prompt: "Who has ever raced to get a class, a concert ticket, or an appointment?",
    content: (
      <Cover
        eyebrow="Guest Lecture"
        title={
          <>
            From Code <br />
            to <span>Systems</span>
          </>
        }
        subtitle="An introduction to system design"
      />
    ),
  },
  {
    section: "Guest speaker",
    title: "Jason Thompson",
    minutes: 1,
    layout: "bio",
    notes:
      "Hi, I’m Jason Thompson. I graduated from Longwood University in 2021, and it’s good to be back. I worked in Java as a Software Engineer at [24]7.ai. Then I joined Tyler Technologies as an Application Engineer, working in Java and JavaScript. Today I’m a Senior Software Engineer at Capital One, where I mainly use TypeScript and C#. Whatever language you use, you still have to decide how the pieces fit together. Let’s look at how that works when you register for classes.",
    prompt: "When you click Enroll, what do you think the system checks first?",
    content: (
      <>
        <p className="alma">Longwood University · Class of 2021</p>
        <ol className="career">
          {[
            ["[24]7.ai", "Software Engineer", "Java"],
            ["Tyler Technologies", "Application Engineer", "Java & JavaScript"],
            ["Capital One", "Senior Software Engineer", "TypeScript & C#"],
          ].map(([company, role, languages]) => (
            <li key={company}>
              <h3>{company}</h3>
              <p>{role}</p>
              <span>{languages}</span>
            </li>
          ))}
        </ol>
      </>
    ),
  },
  {
    section: "Your design brief",
    title: "Where would you start?",
    minutes: 3,
    notes:
      "Make clear this is a hypothetical project. Give everyone ten seconds to think, then collect three answers. If someone suggests a database, ask what it must remember. If someone suggests a website, ask who will use it. Write those questions down for later.",
    prompt: "What would you ask the registrar before writing any code?",
    followUp: "What would change if the new system had to run alongside the old one for a semester?",
    layout: "statement",
    content: (
      <p>
        Imagine a fictional university with 20,000 students has hired <strong>your team</strong> to replace its
        course registration system.
      </p>
    ),
  },
  {
    section: "The big picture",
    title: "What is system design?",
    minutes: 2,
    layout: "statement",
    notes:
      "Start with a paper sign-up sheet. Who keeps the list? Who checks for openings? Who tells a student they are in? When we move online, we still have to assign those jobs. That is the design problem.",
    prompt: "If two people each keep a separate list, what could go wrong?",
    content: (
      <p>
        System design means deciding <strong>which part does each job</strong> and how the parts share
        information.
      </p>
    ),
  },
  {
    section: "Design choices",
    title: "One request, two possible designs",
    minutes: 3,
    notes:
      "Imagine a student opens the catalog. We can fetch the latest description each time or reuse a copy. Ask for a vote before discussing which information changes often. Save the answer for our scaling discussion.",
    prompt: "Would you make the same choice for a course description and a student’s final schedule?",
    followUp: "How would you decide how old a copy can be? Who should set that limit?",
    content: (
      <div className="pair">
        <div className="panel feature">
          <Database className="symbol" />
          <h3>Look it up every time</h3>
          <p>Students see the latest description. Every refresh gives the database more work.</p>
        </div>
        <div className="panel feature">
          <Zap className="symbol" />
          <h3>Reuse a saved copy</h3>
          <p>Popular pages load faster. Students might see yesterday’s description.</p>
        </div>
      </div>
    ),
  },
  {
    section: "Requirements",
    title: "Who needs this system?",
    minutes: 2,
    notes:
      "Take one answer from each perspective. Invite a professor to name a problem that students might never see. Agree to focus the first release on student registration, with the registrar setting the rules.",
    prompt: "What would a professor need to know on the first day of class?",
    layout: "split",
    content: (
      <Rows
        items={[
          [Users, "Students", "Can I get the classes I need?"],
          [BookOpen, "Faculty", "Who is actually enrolled in my section?"],
          [ListChecks, "Registrar", "Can we enforce deadlines and class limits?"],
        ]}
      />
    ),
  },
  {
    section: "It’s 7:59 a.m.",
    title: "Functional Requirements",
    revealContent: true,
    minutes: 2,
    layout: "split",
    notes:
      "It’s 7:59 a.m. Maya wants the Tuesday section of CMSC 201. A section is one offering of a course. Ask for the actions she needs before you reveal the list. Press Next to show the answers. Now suppose every feature works, but each search takes 30 seconds. Would we call that a success?",
    prompt: "What should students be able to do when registration opens?",
    content: (
      <Rows
        items={[
          [Search, "Browse", "Find an open section that fits."],
          [BookOpen, "Enroll or drop", "Change a registration."],
          [ListChecks, "Check the schedule", "See which classes are confirmed."],
        ]}
      />
    ),
  },
  {
    section: "How well must it work?",
    title: "Non-Functional Requirements & Constraints",
    minutes: 3,
    notes:
      "These are made-up targets for our example. Ask the room which promises could occasionally slip and which must always hold. Half a second is 500 milliseconds. A slow search is frustrating. A false confirmation can change someone’s semester.",
    prompt: "Would you rather wait two seconds for an answer or get an instant answer that might be wrong?",
    followUp:
      "Speed and capacity are non-functional requirements. The seat limit is an invariant, a rule that must survive every change. How would you test it with 100 simultaneous attempts?",
    content: (
      <Table
        heads={["Concern", "Requirement", "How to check"]}
        rows={[
          ["Speed", "95 in 100 searches take at most 0.5 s", "Time the responses"],
          ["Capacity", "Handle 20,000 active students", "Rehearse the rush"],
          ["Privacy", "Only show your own schedule", "Test access controls"],
          ["Correctness", "Never exceed the seat limit", "Race for the last seat"],
        ]}
      />
    ),
  },
  {
    section: "Workload",
    title: "How busy is registration?",
    minutes: 3,
    notes:
      "Use a fictional university. Ask the room to multiply 20,000 students by five courses. That gives 100,000 clicks if each course takes one click. Ten minutes is 600 seconds. Dividing gives the average. Pause before asking whether that average is enough.",
    prompt: "When would you expect the busiest ten seconds to happen?",
    followUp:
      "If half the clicks arrive in the first minute, that minute averages about 833 requests per second. What happens to the estimate if students also refresh four times per click?",
    content: (
      <>
        <div className="metrics">
          {[
            ["20,000", "students"],
            ["5", "courses each"],
            ["10 min", "registration window"],
          ].map(([n, label]) => (
            <div key={n} className="panel metric">
              <strong>{n}</strong>
              <p>{label}</p>
            </div>
          ))}
        </div>
        <div className="equation">
          100,000 requests ÷ 600 seconds <span>≈ 167 requests/sec</span>
        </div>
      </>
    ),
  },
  {
    section: "Capacity planning",
    title: "How much do we store?",
    minutes: 2,
    notes:
      "Use round numbers for a fictional campus. Assume one enrollment record needs 100 bytes. Multiply by 100,000 records to get ten million bytes, or about 10 MB. Keep course files and video outside this estimate.",
    prompt: "If the records fit on a phone, why might registration still slow down?",
    followUp: "How would ten years of history, indexes, audit logs, and backups affect this estimate?",
    content: (
      <>
        <div className="metrics">
          {[
            ["100,000", "enrollment records"],
            ["100 B", "per record, assumed"],
            ["10 MB", "per term, roughly"],
          ].map(([n, label]) => (
            <div key={n} className="panel metric">
              <strong>{n}</strong>
              <p>{label}</p>
            </div>
          ))}
        </div>
        <p className="caption">
          The records are small. The challenge is thousands of students arriving at once.
        </p>
      </>
    ),
  },
  {
    section: "First design",
    title: "Start with one server",
    minutes: 3,
    notes:
      "Draw these three boxes and leave room to grow. The browser is the client. It sends a message called a request. The app server runs the rules and replies. The database keeps the records even if the server restarts. Trace the reply back to the student.",
    prompt: "If Maya closes her laptop, where does her schedule live?",
    followUp:
      "One application can handle search and enrollment together. What release or team constraints would justify splitting those jobs into separate services?",
    content: (
      <Architecture
        stage="basic"
        caption="The browser asks. The app checks the rules. The database remembers."
      />
    ),
  },
  {
    section: "Data modeling",
    title: "What belongs in the database?",
    minutes: 3,
    notes:
      "These are three separate tables in one database, and each row is one thing. A section is one offering of a course, such as the Tuesday meeting of CMSC 201, and seats counts the open spots. Enrollments only stores pairs of IDs. Follow the underlined numbers: student 42 is Maya and section 23 is SPAN 101, so she is already taking Spanish. Section 23 appears twice, so it has two students. Nobody here has CMSC 201 yet.",
    prompt: "Why use a student number instead of a name?",
    followUp:
      "A unique student and section pair prevents duplicate enrollments. An index on student ID can speed up schedule lookups. What does that cost when we add a row?",
    content: <DataModel />,
  },
  {
    section: "Building blocks",
    title: "How does the browser ask?",
    minutes: 3,
    notes:
      "Read the exchange aloud. “Show me my schedule.” “You’re in SPAN 101.” An API, or application programming interface, is the agreement on how to ask and what the reply will look like. GET means read. The server uses your sign-in to decide who “me” is.",
    prompt: "Could the campus phone app ask the same question and draw a different calendar?",
    followUp:
      "If the server starts returning a different name for the courses field, what happens to older apps? Ask for a way to change the API without breaking them.",
    content: (
      <>
        <div className="pair">
          <Code label="Request · Show my schedule">
            <b>GET</b> /me/schedule
          </Code>
          <Code label="Response · You’re in SPAN 101">
            <i>200 OK</i>
            {"\n"}
            {"{"} <em>&quot;courses&quot;</em>: [<i>&quot;SPAN 101&quot;</i>] {"}"}
          </Code>
        </div>
        <p className="caption">
          An API defines what the browser can ask for and what the server will send back.
        </p>
      </>
    ),
  },
  {
    section: "Request walkthrough",
    title: "What happens when Maya enrolls?",
    minutes: 3,
    notes:
      "Maya clicks Enroll. The browser sends the section number. The server uses her sign-in to identify her, checks the rules, then saves the enrollment. Only after that succeeds can the server tell her she is in. Have a volunteer trace the reply in reverse.",
    prompt: "Which decision would be unsafe to leave entirely to the browser?",
    followUp:
      "If the reply is lost after saving, the browser cannot tell whether it worked. Give the attempt an ID and return its saved result on a retry. That makes the operation idempotent.",
    content: (
      <>
        <Flow
          steps={[
            [Monitor, "Browser", "Ask to join section 17"],
            [Server, "App server", "Check Maya’s eligibility"],
            [Database, "Database", "Save the link 42 → 17"],
          ]}
        />
        <p className="caption">The server replies “Enrolled.” The next schedule lookup includes SPAN 101 and CMSC 201.</p>
      </>
    ),
  },
  {
    section: "Scaling the app",
    title: "One server falls behind",
    revealSteps: 2,
    minutes: 2,
    notes:
      "That worked for Maya. Now it is 8 a.m., thousands of students are doing the same thing, and our one server can’t keep up. Ask what they would do. Press Next for vertical scaling: a bigger server is often a sensible first step. Press Next again for horizontal scaling. Registration favors more servers: add them for the rush, remove them afterward, and keep going if one fails.",
    prompt: "Our one server is overwhelmed. What would you do?",
    followUp:
      "When would a bigger server be the better choice? Think about cost, effort, and an application that keeps important information in its own memory.",
    content: <ScalingChoices />,
  },
  {
    section: "Scaling the app",
    title: "Add more servers",
    minutes: 1,
    notes:
      "Suppose a rehearsal shows the app is busy while the database has room, so we add copies of the app. A load balancer chooses a healthy copy for each request, like sending people to open checkout lanes.",
    prompt: "What if a student’s next request reaches a different server?",
    followUp:
      "What data must be shared for any copy to handle a signed-in user? What if the database is already the bottleneck?",
    content: (
      <Architecture
        stage="scale"
        caption="A load balancer shares requests across copies of the app. Each copy uses the same records."
      />
    ),
  },
  {
    section: "Scaling reads",
    title: "Everyone hits refresh",
    minutes: 3,
    notes:
      "Recall the opening choice. A cache stores a copy that is quick to read. If a description is missing, the app reads it from the database and saves a copy. Later searches can reuse it. An edit can make the copy stale.",
    prompt: "Which information could be a minute old without hurting students?",
    followUp: "If all copies expire at 8 a.m., how could we avoid thousands of identical database lookups?",
    content: (
      <Architecture
        stage="cache"
        caption="Reuse course descriptions from the cache. Check the database before confirming a seat."
      />
    ),
  },
  {
    section: "Background work",
    title: "Can the email wait?",
    minutes: 2,
    notes:
      "Maya needs confirmation on screen right away. Save the enrollment and the pending email task together. A publisher passes saved tasks to a queue, a to-do list. A worker takes each task and sends the message. That lets the app reply before email finishes.",
    prompt: "If email is down, should Maya still be able to enroll?",
    followUp:
      "What if the worker sends a message and crashes before marking it done? Consider duplicate delivery and retry limits.",
    content: (
      <Architecture
        stage="email"
        caption="The student gets an answer immediately after the save. A worker sends the email later."
      />
    ),
  },
  {
    section: "Reliability",
    title: "What if a component fails?",
    minutes: 2,
    notes:
      "Maya clicks Enroll and one app server stops responding. The balancer can send later requests to another healthy copy. The shared database is still a single point of failure. If we cannot verify a seat, pause new enrollments and keep saved listings available. Then say: “You might have noticed we added more app servers but still have only one database. Real systems usually keep a standby copy that can take over. Doing that well is a whole topic of its own, because the copy can be slightly behind, and you don’t want to hand out a seat twice. We won’t go into it today, but it’s a good thing to look up.”",
    prompt:
      "Write one sentence you would show Maya if the database stopped responding after she clicked Enroll.",
    followUp:
      "A standby database can take over after a failure. What if it is a few seconds behind? Ask how much lost data and downtime the university could accept.",
    content: (
      <Table
        heads={["Failure", "Keep working", "Protect the student"]}
        rows={[
          ["One server crashes", "Use another server", "Retry safely"],
          ["Email goes down", "Keep enrolling students", "Show status in the portal"],
          ["Database is offline", "Show saved listings", "Pause new enrollments"],
        ]}
      />
    ),
  },
  {
    section: "Race condition",
    title: "Two students. One seat.",
    minutes: 3,
    notes:
      "Rewind to the moment Maya clicked Enroll. Maya and Leo both see one seat left in CMSC 201. Maya clicks first, but Leo’s request arrives first. Take a quick vote on who should win. Press Read seats, then Enroll Maya. Ask the room to predict Leo’s result before pressing Enroll Leo. Both checks happened before either change. This timing bug is a race condition.",
    prompt: "Both requests saw one seat. Which one is working with old information now?",
    followUp:
      "Even if Leo’s request arrived first, Maya’s might finish first. What would the university need to record to enforce an arrival-order policy?",
    demoSteps: race.length,
    content: <Race />,
  },
  {
    section: "Correctness",
    title: "How do we protect the last seat?",
    minutes: 1,
    notes:
      "The database is the one place all app servers share. Have it check and claim the seat as one action, then save the enrollment in the same transaction. If saving fails, undo the claim. That prevents double booking. The registrar still decides the fairness rule.",
    prompt: "What should happen to the seat if the system cannot save Maya’s enrollment?",
    followUp:
      "In SQL, use UPDATE sections SET seats = seats - 1 WHERE id = :id AND seats > 0 inside a transaction. Insert the enrollment only if one row changed. Roll back on failure. Why would an ordinary read followed by an unconditional write still be risky?",
    content: (
      <>
        <Flow
          steps={[
            [LockKeyhole, "One decision", "Check and claim the seat in one step."],
            [CircleCheck, "Maya gets in", "Save her enrollment and the new count together."],
            [Users, "Leo sees “full”", "His request finds zero seats left."],
          ]}
        />
        <p className="caption">
          A transaction saves both changes or neither. If saving fails, the seat stays open.
        </p>
      </>
    ),
  },
  {
    section: "Observability",
    title: "How would we know?",
    minutes: 2,
    layout: "split",
    notes:
      "Observability means using evidence from the running system to understand what is happening. A machine can be running while students cannot enroll. Separate “class full” from a broken Enroll button. Ask the room to choose one signal to watch at 8 a.m.",
    prompt: "Email is broken but students are still getting seats. Which number would give that away?",
    followUp:
      "What if a search takes 100 milliseconds for 99 students and 20 seconds for one? The average hides that experience. Which slow requests would you investigate first?",
    content: (
      <Rows
        items={[
          [Gauge, "Wait time", "How slow are the slowest searches?"],
          [ShieldCheck, "Outcomes", "Are valid enrollments failing?"],
          [Inbox, "Email backlog", "How long has the oldest email waited?"],
        ]}
      />
    ),
  },
  {
    section: "Design review",
    title: "Trace the finished system",
    minutes: 2,
    notes:
      "Point to every addition and ask what evidence justified it. Trace a catalog search, then an enrollment, then a delayed email. Have the class name the parts each action can skip.",
    prompt: "If we removed the queue, what would get simpler and what could get slower?",
    followUp: "Which components now need monitoring, maintenance, and someone available to fix them?",
    content: (
      <Architecture
        stage="review"
        caption="Search can use a copy. Enrollment needs the official record. Email can wait."
      />
    ),
  },
  {
    section: "Takeaways",
    title: "A process you can reuse",
    minutes: 1,
    notes:
      "Return to the questions you collected at the beginning. Point to the decision each question influenced. Ask students to apply the same process to booking a study room.",
    prompt: "What would you ask before designing a study-room booking system?",
    followUp: "If demand doubled, which measurement would you look at before buying another server?",
    content: (
      <>
        <Flow
          steps={[
            [Users, "Understand", "Who needs what? How much demand?"],
            [CodeXml, "Design", "Draw the simplest design that works."],
            [Gauge, "Test and revise", "Measure where it slows or fails."],
          ]}
        />
        <p className="caption">
          For every part you add, explain the problem it solves and the cost it introduces.
        </p>
      </>
    ),
  },
  {
    section: "Discussion",
    title: "Questions?",
    minutes: 7,
    layout: "cover",
    notes:
      "Invite questions about the architecture, a design choice students disagree with, or the move from coursework to industry. Use the overview to revisit a diagram.",
    prompt: "Which decision would you reconsider if the university had half the budget?",
    content: (
      <Cover
        eyebrow="Discussion"
        title={
          <>
            Questions<span>?</span>
          </>
        }
        subtitle="Which part would you design differently?"
      />
    ),
  },
];
