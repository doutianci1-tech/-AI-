-- ============================================
-- 小语AI学习系统 · 数据库建表脚本
-- Supabase (Postgres)
-- ============================================

-- 0. 学生档案
CREATE TABLE students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  grade INT NOT NULL,
  avatar TEXT DEFAULT '👧',
  ai_name TEXT,
  parent_pin TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 1. 学习会话（每天一条）
CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES students(id),
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  phase TEXT NOT NULL DEFAULT 'opening',
  phase_start_time TIMESTAMPTZ DEFAULT now(),
  total_time_seconds INT DEFAULT 0,
  completed BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. 聊天消息
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES sessions(id),
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content TEXT NOT NULL,
  safety_flag TEXT,           -- 'high', 'mid', 'low', NULL
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. 题库
CREATE TABLE question_bank (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject TEXT NOT NULL CHECK (subject IN ('math', 'chinese', 'english')),
  topic TEXT NOT NULL,
  type_name TEXT NOT NULL,
  difficulty INT NOT NULL CHECK (difficulty BETWEEN 1 AND 5),
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  solution TEXT,
  verified BOOLEAN DEFAULT false,
  source TEXT DEFAULT 'manual',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. 答题记录
CREATE TABLE problems (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES students(id),
  session_id UUID REFERENCES sessions(id),
  question_id UUID REFERENCES question_bank(id),
  subject TEXT NOT NULL,
  student_answer TEXT,
  correct_answer TEXT NOT NULL,
  is_correct BOOLEAN,
  is_careless BOOLEAN DEFAULT false,  -- 粗心
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. 错题/题型卡片
CREATE TABLE error_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES students(id),
  problem_id UUID REFERENCES problems(id),
  subject TEXT NOT NULL,
  type_name TEXT NOT NULL,
  method TEXT NOT NULL,
  signal_words TEXT NOT NULL,
  self_problem TEXT,
  status TEXT DEFAULT 'learning' CHECK (status IN ('learning', 'reviewing', 'graduated')),
  review_count INT DEFAULT 0,
  last_reviewed_at TIMESTAMPTZ,
  next_review_at TIMESTAMPTZ,    -- 3天后
  graduated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 6. 积分账本
CREATE TABLE points_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES students(id),
  amount INT NOT NULL CHECK (amount > 0),  -- 只增不减
  reason TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('answer', 'induction', 'teaching', 'drawing', 'streak', 'daily')),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 7. 学生统计（实时汇总）
CREATE TABLE student_stats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES students(id) UNIQUE,
  total_points INT DEFAULT 0,
  streak_days INT DEFAULT 0,
  last_active_date DATE,
  math_level INT DEFAULT 1 CHECK (math_level BETWEEN 1 AND 5),
  chinese_level INT DEFAULT 1 CHECK (chinese_level BETWEEN 1 AND 5),
  english_level INT DEFAULT 1 CHECK (english_level BETWEEN 1 AND 5),
  total_cards_created INT DEFAULT 0,
  total_cards_graduated INT DEFAULT 0,
  milk_tea_redeemed INT DEFAULT 0,
  bbq_redeemed INT DEFAULT 0,
  puppy_progress INT DEFAULT 0,  -- 0-100
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 8. 粗心账
CREATE TABLE careless_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES students(id),
  problem_id UUID REFERENCES problems(id),
  subject TEXT NOT NULL,
  points_lost INT DEFAULT 1,
  week_start DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 9. 家长报告
CREATE TABLE reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES students(id),
  type TEXT NOT NULL CHECK (type IN ('daily', 'weekly', 'final')),
  week_start DATE,
  week_end DATE,
  content JSONB NOT NULL,         -- 结构化报告数据
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 10. 提醒/警报
CREATE TABLE alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES students(id),
  level TEXT NOT NULL CHECK (level IN ('low', 'mid', 'high')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  action_taken TEXT,
  resolved BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 11. 积分兑换记录
CREATE TABLE reward_redemptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES students(id),
  reward_type TEXT NOT NULL CHECK (reward_type IN ('milk_tea', 'bbq')),
  points_spent INT NOT NULL,
  redeemed_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- 索引
-- ============================================

CREATE INDEX idx_sessions_student_date ON sessions(student_id, date);
CREATE INDEX idx_messages_session ON messages(session_id);
CREATE INDEX idx_problems_student ON problems(student_id);
CREATE INDEX idx_error_cards_student ON error_cards(student_id);
CREATE INDEX idx_error_cards_status ON error_cards(status);
CREATE INDEX idx_points_log_student ON points_log(student_id);
CREATE INDEX idx_alerts_student_resolved ON alerts(student_id, resolved);
CREATE INDEX idx_reports_student_type ON reports(student_id, type);
CREATE INDEX idx_careless_ledger_student_week ON careless_ledger(student_id, week_start);

-- ============================================
-- RLS (Row Level Security) 基础
-- ============================================

-- 开启 RLS
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE error_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE points_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;

-- 示例策略：孩子只能读自己的数据
-- (实际部署时再细化各表的策略)
