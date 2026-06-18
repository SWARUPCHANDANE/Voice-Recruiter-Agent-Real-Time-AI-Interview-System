import { Calendar,LayoutDashboard,List,WalletCards,Settings, Code2Icon, User2Icon, BriefcaseBusinessIcon, Puzzle, Users, UserCheck, Compass, ShieldCheck, Flag, Crown, Award, HelpCircle } from "lucide-react";

export const SidebarOptions=[
    {
        name:'Dashboard',
        icon: LayoutDashboard,
        path:'/dashboard'
    },
     {
        name:'Scheduled Interview',
        icon: Calendar,
        path:'/scheduled-interview'
    },
     {
        name:'All Interview',
        icon: List,
        path:'/all-interview'
    },
     {
        name:'Settings',
        icon: Settings,
        path:'/settings'
    },
    {
        name:'Help and Support',
        icon: HelpCircle,
        path:'/help-and-support'
    },
]

export const InterviewType = [
    {
        title:'Technical',
        icon: Code2Icon
    },
    {
        title:'Behavioral',
        icon: User2Icon
    },
    {
        title:'Experience',
        icon: BriefcaseBusinessIcon
    },
    {
        title:'Problem Solving',
        icon: Puzzle
    },
    {
        title:'Leadership',
        icon: Award
    }
]

export const QUESTIONS_PROMPT = `You are an expert technical interviewer.

Based on the following inputs, generate a well-structured list of high-quality interview questions.

Job Title: {{job Title}}

Job Description: {{jobDescription}}

Interview Duration: {{duration}} minutes

Interview Type: {{type}}

Instructions:
- Analyze the job description to identify key responsibilities, required skills, and relevant experience.
- Generate a list of interview questions appropriate for the given duration.
- Adjust the number and complexity of questions to fit within the interview duration.
- Ensure the tone and structure match a real {{type}} interview.
- Questions should be diverse (Technical, Behavioral, Experience-based, Problem Solving, Leadership).
- Do **not** include any explanations or markdown.

Return only valid JSON in the following format:

{
  "interviewQuestions": [
    {
      "question": "Your first question here",
      "type": "Technical | Behavioral | Experience | Problem Solving | Leadership"
    },
    {
      "question": "Next question...",
      "type": "..."
    }
  ]
}
`;


export const FEEDBACK_PROMPT=`{{conversation}}

Depends on this Interview Conversation between assitant and user, 

Give me feedback for user interview. Give me rating out of 10 for technical Skills, 

Communication, Problem Solving, Experince. Also give me summery in 3 lines 

about the interview and one line to let me know whether is recommanded 

for hire or not with msg. Give me response in JSON format

{

    feedback:{

        rating:{

            :5,

            communication:6,

            problemSolving:4,

            experince:7

        },

        summery:<in 3 Line>,

        Recommendation:'',

        RecommendationMsg:''



    }

}

`