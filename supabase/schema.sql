-- ============================================================
-- 节气农事助手 · Supabase 数据库初始化脚本
-- 运行：Supabase 控制台 → SQL Editor → New query → 粘贴 → Run
-- 功能：建 3 张表 + 24 节气种子数据 + RLS 策略 + 识物图片存储桶
-- ============================================================

-- ---------- 1. 表结构 ----------
create table if not exists solar_terms (
  id bigint generated always as identity primary key,
  order_index int not null,
  name text not null,
  season text not null,
  date_range text,
  phenology text,
  proverb text,
  farming_tip text
);

create table if not exists farm_tasks (
  id bigint generated always as identity primary key,
  title text not null,
  term text,
  due_date date,
  done boolean default false,
  note text,
  device_id text,
  created_at timestamptz default now()
);

create table if not exists identify_records (
  id bigint generated always as identity primary key,
  category text default '作物',
  name text not null,
  note text,
  image_url text,
  confidence int,
  engine text,
  device_id text,
  created_at timestamptz default now()
);

-- 兼容已有表：补充新增字段
alter table farm_tasks add column if not exists device_id text;
alter table identify_records add column if not exists device_id text;
alter table identify_records add column if not exists confidence int;
alter table identify_records add column if not exists engine text;

create index if not exists farm_tasks_device_idx on farm_tasks (device_id);
create index if not exists identify_records_device_idx on identify_records (device_id);

-- ---------- 2. 24 节气种子数据 ----------
insert into solar_terms (order_index, name, season, date_range, phenology, proverb, farming_tip)
select * from (values
  (1,  '立春', '春', '2/3–2/5',  '东风解冻；蛰虫始振；鱼陟负冰', '立春一年端，种地早盘算', '翻耕整地、施足底肥，检修农具，准备春播育苗。'),
  (2,  '雨水', '春', '2/18–2/20', '獭祭鱼；候雁北；草木萌动',     '雨水落了雨，阴阴沉沉到谷雨', '清沟理墒，防治春旱，果树萌芽前追肥。'),
  (3,  '惊蛰', '春', '3/5–3/7',  '桃始华；仓庚鸣；鹰化为鸠',       '惊蛰一犁土，春分地气通', '防治越冬害虫，抢墒播种春玉米、大豆。'),
  (4,  '春分', '春', '3/20–3/22', '玄鸟至；雷乃发声；始电',         '春分麦起身，肥水要紧跟', '小麦返青拔节期追肥浇水，搞好田间管理。'),
  (5,  '清明', '春', '4/4–4/6',  '桐始华；田鼠化为鴽；虹始见',     '清明前后，种瓜点豆', '直播瓜果豆类，移栽蔬菜，注意倒春寒。'),
  (6,  '谷雨', '春', '4/19–4/21', '萍始生；鸣鸠拂其羽；戴胜降于桑', '谷雨前后，栽瓜种豆', '播种棉花、花生，加强茶园管理与春灌。'),
  (7,  '立夏', '夏', '5/5–5/7',  '蝼蝈鸣；蚯蚓出；王瓜生',         '立夏看夏，夏收靠它', '抢收春夏熟作物，做好作物水肥与病虫害防治。'),
  (8,  '小满', '夏', '5/20–5/22', '苦菜秀；靡草死；麦秋至',         '小满不满，麦有一险', '小麦灌浆期防干热风，水稻插秧备耕。'),
  (9,  '芒种', '夏', '6/5–6/7',  '螳螂生；鵙始鸣；反舌无声',       '芒种忙忙种，秋后才能收', '抢收麦、抢种秋粮，水稻栽插，管护秧田。'),
  (10, '夏至', '夏', '6/21–6/22', '鹿角解；蜩始鸣；半夏生',         '夏至不过不热，冬至不过不寒', '加强田间除草排涝，注意伏旱与病虫害。'),
  (11, '小暑', '夏', '7/6–7/8',  '温风至；蟋蟀居宇；鹰始鸷',       '小暑大暑，灌死老鼠', '及时灌溉抗旱，防治水稻、蔬菜高温病害。'),
  (12, '大暑', '夏', '7/22–7/24', '腐草为萤；土润溽暑；大雨时行',   '大暑不暑，五谷不鼓', '抢管秋粮，防暴雨洪涝，抢种晚秋作物。'),
  (13, '立秋', '秋', '8/7–8/9',  '凉风至；白露生；寒蝉鸣',         '立秋三场雨，秕稻变成米', '加强秋作物后期管理，准备秋菜播种。'),
  (14, '处暑', '秋', '8/22–8/24', '鹰乃祭鸟；天地始肃；禾乃登',     '处暑种高山，白露种平川', '秋收秋种衔接，适时收获早秋作物。'),
  (15, '白露', '秋', '9/7–9/9',  '鸿雁来；玄鸟归；群鸟养羞',       '白露白迷迷，秋分稻秀齐', '水稻灌浆壮籽，播种油菜、菠菜等秋菜。'),
  (16, '秋分', '秋', '9/22–9/24', '雷始收声；蛰虫坯户；水始涸',     '秋分不露头，割了喂老牛', '抢收秋收作物，整地备播冬小麦。'),
  (17, '寒露', '秋', '10/7–10/9', '鸿雁来宾；雀入大水为蛤；菊有黄华', '寒露到霜降，种麦不慌张', '适时播种冬小麦，果园施基肥、摘果。'),
  (18, '霜降', '秋', '10/23–10/24', '豺乃祭兽；草木黄落；蛰虫咸俯', '霜降摘柿子，立冬打软枣', '收获晚秋作物，防寒保暖，储菜备冬。'),
  (19, '立冬', '冬', '11/7–11/8', '水始冰；地始冻；雉入大水为蜃',   '立冬不拔菜，必定受了害', '收获储藏蔬菜，检修农具，开展农田水利。'),
  (20, '小雪', '冬', '11/22–11/23', '虹藏不见；天气上升；闭塞成冬', '小雪雪满天，来年必丰年', '积蓄农家肥，果树冬剪，牲畜防寒越冬。'),
  (21, '大雪', '冬', '12/6–12/8', '鹖鴠不鸣；虎始交；荔挺出',       '大雪兆丰年，瑞雪压丰年', '兴修水利，积肥造肥，做好棚舍保温。'),
  (22, '冬至', '冬', '12/21–12/23', '蚯蚓结；麋角解；水泉动',       '冬至阳生春又来', '越冬作物防寒，棚菜管理，总结全年农事。'),
  (23, '小寒', '冬', '1/5–1/7',  '雁北乡；鹊始巢；雉始雊',         '小寒大寒，冻成一团', '畜禽保暖，备足饲料，安排来年种植计划。'),
  (24, '大寒', '冬', '1/20–1/21', '鸡乳；征鸟厉疾；水泽腹坚',       '大寒到顶点，日后天渐暖', '修整农具、选购良种，为春耕生产做准备。')
) as v(order_index, name, season, date_range, phenology, proverb, farming_tip)
where not exists (select 1 from solar_terms);

-- ---------- 3. 行级安全（课程演示：放开匿名读写） ----------
alter table solar_terms enable row level security;
alter table farm_tasks enable row level security;
alter table identify_records enable row level security;

drop policy if exists "anon read solar_terms" on solar_terms;
drop policy if exists "anon all farm_tasks" on farm_tasks;
drop policy if exists "anon all identify_records" on identify_records;

create policy "anon read solar_terms" on solar_terms for select using (true);
create policy "anon all farm_tasks" on farm_tasks for all using (true) with check (true);
create policy "anon all identify_records" on identify_records for all using (true) with check (true);

-- 说明：前端用 device_id 做逻辑隔离（每个设备只看自己的待办与记录）
-- 正式上线建议接入 Supabase Auth，并将策略改为 auth.uid() = user_id

-- ---------- 4. 识物图片存储桶（可选） ----------
insert into storage.buckets (id, name, public)
values ('field-photos', 'field-photos', true)
on conflict (id) do nothing;

drop policy if exists "public read field photos" on storage.objects;
drop policy if exists "anon upload field photos" on storage.objects;
create policy "public read field photos" on storage.objects
  for select using (bucket_id = 'field-photos');
create policy "anon upload field photos" on storage.objects
  for insert with check (bucket_id = 'field-photos');
