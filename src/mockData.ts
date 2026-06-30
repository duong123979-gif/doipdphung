import { ClassItem, Criterion, InspectionRecord, MovementRecord, RosterItem, TrainingSubject, TrainingQuestion, TrainingSession, SchoolWeek } from './types';

export const INITIAL_CLASSES: ClassItem[] = [
  { id: 'c1', name: 'Chi đội 9A1', grade: 9, teacher: 'Cô Nguyễn Thị Mai', saoDoMembers: ['Nguyễn Văn An', 'Trần Thị Bình'], students: ['Nguyễn Văn An', 'Trần Thị Bình', 'Lê Hải Đăng'] },
  { id: 'c2', name: 'Chi đội 9A2', grade: 9, teacher: 'Thầy Lê Hoàng Nam', saoDoMembers: ['Lê Văn Cường', 'Phạm Minh Đức'], students: ['Lê Văn Cường', 'Phạm Minh Đức'] },
  { id: 'c3', name: 'Chi đội 8A1', grade: 8, teacher: 'Cô Phạm Thanh Thủy', saoDoMembers: ['Hoàng Thùy Linh', 'Vũ Anh Tuấn'], students: ['Hoàng Thùy Linh', 'Vũ Anh Tuấn'] },
  { id: 'c4', name: 'Chi đội 8A2', grade: 8, teacher: 'Thầy Nguyễn Văn Hùng', saoDoMembers: ['Đỗ Duy Mạnh', 'Bùi Tiến Dũng'], students: ['Đỗ Duy Mạnh', 'Bùi Tiến Dũng'] },
  { id: 'c5', name: 'Chi đội 7A1', grade: 7, teacher: 'Cô Đỗ Hồng Hạnh', saoDoMembers: ['Nguyễn Gia Bảo', 'Lê Khánh Ngọc'], students: ['Nguyễn Gia Bảo', 'Lê Khánh Ngọc'] },
  { id: 'c6', name: 'Chi đội 7A2', grade: 7, teacher: 'Cô Hoàng Thu Hà', saoDoMembers: ['Trần Bảo Nam', 'Phạm Thùy Chi'], students: ['Trần Bảo Nam', 'Phạm Thùy Chi'] },
  { id: 'c7', name: 'Chi đội 6A1', grade: 6, teacher: 'Cô Vũ Thị Lan', saoDoMembers: ['Đặng Minh Khang', 'Nguyễn Hà Linh'], students: ['Đặng Minh Khang', 'Nguyễn Hà Linh'] },
  { id: 'c8', name: 'Chi đội 6A2', grade: 6, teacher: 'Thầy Ngô Tiến Dũng', saoDoMembers: ['Phan Anh Thư', 'Trần Đức Anh'], students: ['Phan Anh Thư', 'Trần Đức Anh'] }
];

export const INITIAL_CRITERIA: Criterion[] = [
  // Nền nếp (Discipline)
  { id: 'cr1', category: 'discipline', name: 'Đi học muộn', points: -2, description: 'Học sinh đi học sau tiếng trống báo giờ tập trung hoặc vào lớp.' },
  { id: 'cr2', category: 'discipline', name: 'Sai trang phục / đồng phục', points: -2, description: 'Không mặc đúng đồng phục quy định, không sơ vin, đi dép lê.' },
  { id: 'cr3', category: 'discipline', name: 'Thiếu khăn quàng đỏ', points: -2, description: 'Đội viên không đeo khăn quàng đỏ khi đến trường.' },
  { id: 'cr4', category: 'discipline', name: 'Nói tục / chửi bậy / ăn quà vặt', points: -5, description: 'Hành vi thiếu văn minh trong khuôn viên nhà trường.' },
  { id: 'cr5', category: 'discipline', name: 'Sử dụng điện thoại sai quy định', points: -5, description: 'Sử dụng điện thoại trong giờ học mà không có sự đồng ý của GV.' },

  // Học tập (Study)
  { id: 'cr6', category: 'study', name: 'Ồn ào / mất trật tự giờ học', points: -3, description: 'Lớp học bị giáo viên bộ môn phê bình trong sổ đầu bài.' },
  { id: 'cr7', category: 'study', name: 'Không chuẩn bị bài đầu giờ', points: -2, description: 'Học sinh không làm bài tập hoặc không mang sách vở.' },
  { id: 'cr8', category: 'study', name: 'Nhận điểm kém (1-4 điểm)', points: -2, description: 'Học sinh bị điểm kém trong các giờ kiểm tra miệng, kiểm tra viết.' },
  { id: 'cr9', category: 'study', name: 'Đạt hoa điểm tốt (9-10 điểm)', points: 5, description: 'Đạt điểm xuất sắc được giáo viên ghi nhận vào sổ theo dõi.' },

  // Vệ sinh (Sanitation)
  { id: 'cr10', category: 'sanitation', name: 'Trực nhật muộn / bẩn', points: -5, description: 'Lớp học không quét dọn sạch sẽ, bảng viết chưa lau trước giờ học.' },
  { id: 'cr11', category: 'sanitation', name: 'Xả rác bừa bãi', points: -3, description: 'Vứt rác ra hành lang, lớp học, bồn hoa.' },
  { id: 'cr12', category: 'sanitation', name: 'Không tắt thiết bị điện khi ra về', points: -3, description: 'Ra về không tắt quạt, điện, điều hòa.' },

  // Hoạt động tập thể (Activity)
  { id: 'cr13', category: 'activity', name: 'Tập thể dục giữa giờ hời hợt', points: -3, description: 'Lớp thực hiện các động tác không đều, đùa nghịch.' },
  { id: 'cr14', category: 'activity', name: 'Vắng mặt chào cờ / hoạt động Đội', points: -5, description: 'Vắng không lý do chính đáng các buổi sinh hoạt tập thể.' },
  { id: 'cr15', category: 'activity', name: 'Tham gia tích cực phong trào Liên đội', points: 10, description: 'Tập thể tích cực đóng góp, hoàn thành xuất sắc nhiệm vụ đột xuất.' }
];

export const INITIAL_ROSTERS: RosterItem[] = [
  { id: 'r1', week: 1, classId: 'c1', area: 'Cổng trường & Sân A', notes: 'Giám sát nề nếp buổi sáng và giờ ra chơi' },
  { id: 'r2', week: 1, classId: 'c2', area: 'Dãy hành lang lớp học tầng 1-2 & Sân B', notes: 'Kiểm tra vệ sinh bồn hoa và hành lang các lớp' },
  { id: 'r3', week: 2, classId: 'c3', area: 'Khu vực nhà xe & Cổng phụ', notes: 'Kiểm tra xe đạp học sinh xếp đúng nơi quy định' },
  { id: 'r4', week: 2, classId: 'c4', area: 'Nhà đa năng & Sân thể thao', notes: 'Theo dõi nề nếp tập thể dục giữa giờ' },
  { id: 'r5', week: 3, classId: 'c5', area: 'Cổng trường & Sân A', notes: 'Chào đón học sinh và kiểm tra trang phục đầu giờ' },
  { id: 'r6', week: 3, classId: 'c6', area: 'Dãy hành lang lớp học tầng 3 & Thư viện', notes: 'Giữ trật tự khu vực thư viện giờ ra chơi' }
];

export const INITIAL_INSPECTIONS: InspectionRecord[] = [
  // Tuần 1
  {
    id: 'ins1',
    classId: 'c7', // 6A1
    inspectorClassId: 'c1', // 9A1 trực tuần
    date: '2026-06-22',
    week: 1,
    items: [
      { criterionId: 'cr1', count: 2, note: 'Gia Bảo, Hà Linh đi muộn' },
      { criterionId: 'cr3', count: 1, note: 'Anh Tuấn không đeo khăn đỏ' },
      { criterionId: 'cr9', count: 3, note: 'Lan Anh, Minh Vy điểm 10 toán' }
    ],
    totalDeduction: 6, // 2*2 + 1*2 = 6
    totalBonus: 15, // 3 * 5 = 15
    finalScore: 109, // 100 - 6 + 15
    note: 'Lớp nề nếp khá tốt, nhiều bông hoa điểm tốt.'
  },
  {
    id: 'ins2',
    classId: 'c8', // 6A2
    inspectorClassId: 'c1',
    date: '2026-06-22',
    week: 1,
    items: [
      { criterionId: 'cr2', count: 3, note: 'Học sinh đi dép lê, thiếu bảng tên' },
      { criterionId: 'cr10', count: 1, note: 'Trực nhật lớp muộn, bảng chưa lau' },
      { criterionId: 'cr6', count: 1, note: 'Ồn ào trong giờ truy bài' }
    ],
    totalDeduction: 14, // 3*2 + 1*5 + 1*3 = 14
    totalBonus: 0,
    finalScore: 86, // 100 - 14
    note: 'Lớp cần chấn chỉnh trực nhật đầu giờ và nề nếp tác phong.'
  },
  {
    id: 'ins3',
    classId: 'c5', // 7A1
    inspectorClassId: 'c2', // 9A2 trực
    date: '2026-06-23',
    week: 1,
    items: [
      { criterionId: 'cr1', count: 1, note: 'Khánh An đi muộn' },
      { criterionId: 'cr11', count: 1, note: 'Vứt vỏ sữa ra bồn hoa' },
      { criterionId: 'cr9', count: 1, note: 'Minh Khôi điểm 9 Văn' }
    ],
    totalDeduction: 5, // 1*2 + 1*3 = 5
    totalBonus: 5, // 1*5 = 5
    finalScore: 100,
    note: 'Nhắc nhở học sinh uống sữa xong phải bỏ rác đúng nơi quy định.'
  },
  {
    id: 'ins4',
    classId: 'c6', // 7A2
    inspectorClassId: 'c2',
    date: '2026-06-23',
    week: 1,
    items: [
      { criterionId: 'cr3', count: 2, note: 'Quên khăn quàng' },
      { criterionId: 'cr12', count: 1, note: 'Học sinh ra về không tắt quạt phòng học' }
    ],
    totalDeduction: 7, // 2*2 + 1*3 = 7
    totalBonus: 0,
    finalScore: 93,
    note: 'Nhắc nhở đội viên nghiêm chỉnh đeo khăn quàng và tắt quạt điện trước khi về.'
  },
  {
    id: 'ins5',
    classId: 'c3', // 8A1
    inspectorClassId: 'c1',
    date: '2026-06-24',
    week: 1,
    items: [
      { criterionId: 'cr9', count: 4, note: 'Phát biểu hăng hái giờ Anh văn' }
    ],
    totalDeduction: 0,
    totalBonus: 20, // 4*5 = 20
    finalScore: 120,
    note: 'Lớp học rất sôi nổi, được giáo viên bộ môn khen ngợi nhiều.'
  },
  {
    id: 'ins6',
    classId: 'c4', // 8A2
    inspectorClassId: 'c1',
    date: '2026-06-24',
    week: 1,
    items: [
      { criterionId: 'cr1', count: 1, note: 'Minh Hoàng đi muộn' },
      { criterionId: 'cr6', count: 1, note: 'Lớp nói chuyện ồn ào giờ Sinh học bị ghi sổ' }
    ],
    totalDeduction: 5, // 1*2 + 1*3 = 5
    totalBonus: 0,
    finalScore: 95,
    note: 'Chú ý trật tự trong giờ học học kỳ.'
  }
];

export const INITIAL_MOVEMENTS: MovementRecord[] = [
  { id: 'm1', classId: 'c1', title: 'Đạt giải Nhất cuộc thi Sáng tạo Khoa học kỹ thuật cấp trường', points: 30, date: '2026-06-15', type: 'bonus', note: 'Phần thưởng đột xuất của Ban giám hiệu' },
  { id: 'm2', classId: 'c3', title: 'Tham gia tích cực phong trào thu gom Kế hoạch nhỏ vượt chỉ tiêu', points: 20, date: '2026-06-18', type: 'bonus', note: 'Thu gom được hơn 150kg giấy vụn' },
  { id: 'm3', classId: 'c8', title: 'Nộp muộn danh sách đăng ký tham gia Đội viên xuất sắc', points: -10, date: '2026-06-20', type: 'penalty', note: 'Nộp chậm 3 ngày so với quy định của Văn phòng Đội' },
  { id: 'm4', classId: 'c5', title: 'Hỗ trợ trang trí Đại hội Cháu ngoan Bác Hồ', points: 15, date: '2026-06-25', type: 'bonus', note: 'Được Ban chỉ huy Liên đội tuyên dương dưới cờ' }
];

export const INITIAL_SUBJECTS: TrainingSubject[] = [
  { id: 's1', name: 'Điều lệ & Nghi thức Đội', icon: 'Award', questionsCount: 4, description: 'Tìm hiểu điều lệ Đội Thiếu niên Tiền phong Hồ Chí Minh và 7 yêu cầu Nghi thức Đội cơ bản.' },
  { id: 's2', name: 'Sổ tay Sao Đỏ & Chấm điểm', icon: 'FileCheck', questionsCount: 4, description: 'Quy trình, biểu mẫu chấm điểm thi đua và cách ứng xử văn minh khi làm nhiệm vụ Sao Đỏ.' },
  { id: 's3', name: 'Lịch sử Đội & Gương anh hùng', icon: 'BookOpen', questionsCount: 4, description: 'Kiến thức về ngày thành lập Đội, các anh hùng thiếu niên như Kim Đồng, Lê Văn Tám...' }
];

export const INITIAL_QUESTIONS: TrainingQuestion[] = [
  // Subject 1: Điều lệ & Nghi thức Đội
  {
    id: 'q1',
    subjectId: 's1',
    content: 'Đội Thiếu niên Tiền phong Hồ Chí Minh do tổ chức nào sáng lập và lãnh đạo?',
    type: 'single',
    options: [
      'Đoàn Thanh niên Cộng sản Hồ Chí Minh',
      'Đảng Cộng sản Việt Nam',
      'Bộ Giáo dục và Đào tạo',
      'Ủy ban Trung ương Mặt trận Tổ quốc Việt Nam'
    ],
    correctAnswer: 'Đảng Cộng sản Việt Nam',
    explanation: 'Đội Thiếu niên Tiền phong Hồ Chí Minh do Đảng Cộng sản Việt Nam sáng lập, Đoàn TNCS Hồ Chí Minh được Đảng giao nhiệm vụ trực tiếp phụ trách Đội.',
    difficulty: 'easy'
  },
  {
    id: 'q2',
    subjectId: 's1',
    content: 'Một trong những yêu cầu của Nghi thức Đội viên là gì?',
    type: 'single',
    options: [
      'Thuộc và hát đúng Quốc ca, Đội ca',
      'Biết chơi ít nhất 2 nhạc cụ Đội',
      'Đã từng là Chi đội trưởng',
      'Phải đạt học lực Giỏi trở lên'
    ],
    correctAnswer: 'Thuộc và hát đúng Quốc ca, Đội ca',
    explanation: 'Yêu cầu cơ bản nhất của Đội viên là thuộc và hát đúng Quốc ca, Đội ca, biết thắt khăn quàng đỏ, chào kiểu Đội viên và thực hiện đúng các động tác cầm cờ, giương cờ.',
    difficulty: 'easy'
  },
  {
    id: 'q3',
    subjectId: 's1',
    content: 'Nhiệm kỳ Đại hội Chi đội diễn ra bao nhiêu lần trong một năm?',
    type: 'single',
    options: [
      '1 lần / năm học',
      '2 lần / năm học',
      '2 năm / 1 lần',
      'Tùy thuộc vào quyết định của Hiệu trưởng'
    ],
    correctAnswer: '1 lần / năm học',
    explanation: 'Theo Điều lệ Đội TNCS Hồ Chí Minh, Đại hội Chi đội được tổ chức mỗi năm học một lần vào đầu năm học (thường diễn ra vào tháng 9 hoặc tháng 10).',
    difficulty: 'medium'
  },
  {
    id: 'q4',
    subjectId: 's1',
    content: 'Tín hiệu chào kiểu Đội viên Thiếu niên Tiền phong Hồ Chí Minh được thực hiện bằng tay nào?',
    type: 'single',
    options: [
      'Tay phải',
      'Tay trái',
      'Cả hai tay',
      'Tay nào thuận thì chào tay đó'
    ],
    correctAnswer: 'Tay phải',
    explanation: 'Đội viên chào bằng tay phải, các ngón tay khép kín giơ lên đầu, cách thùy trán bên phải khoảng 5cm. Cánh tay tạo thành góc chếch.',
    difficulty: 'easy'
  },

  // Subject 2: Sổ tay Sao Đỏ & Chấm điểm
  {
    id: 'q5',
    subjectId: 's2',
    content: 'Khi phát hiện học sinh lớp khác vi phạm nề nếp như đi muộn hoặc không đồng phục, Sao Đỏ nên ứng xử như thế nào là đúng tác phong?',
    type: 'single',
    options: [
      'Ghi lại tên lớp, tên học sinh một cách khách quan, nhắc nhở nhẹ nhàng và ghi vào sổ trực',
      'Quát tháo thật to để răn đe học sinh vi phạm trước mặt mọi người',
      'Tự ý thu giữ phù hiệu hoặc cặp sách của học sinh vi phạm',
      'Bỏ qua nếu học sinh đó xin lỗi hoặc hứa sửa sai'
    ],
    correctAnswer: 'Ghi lại tên lớp, tên học sinh một cách khách quan, nhắc nhở nhẹ nhàng và ghi vào sổ trực',
    explanation: 'Đội viên Sao Đỏ cần làm nhiệm vụ với thái độ công minh, hòa nhã, lịch sự, tôn trọng bạn bè. Tuyệt đối không quát mắng hay tự ý thu giữ đồ dùng cá nhân.',
    difficulty: 'easy'
  },
  {
    id: 'q6',
    subjectId: 's2',
    content: 'Theo quy định Liên đội, nếu một lớp trực nhật bẩn hoặc bảng viết chưa lau khi giáo viên vào lớp thì bị trừ bao nhiêu điểm thi đua?',
    type: 'single',
    options: [
      'Trừ 5 điểm',
      'Trừ 2 điểm',
      'Trừ 10 điểm',
      'Không bị trừ điểm nếu tự dọn dẹp ngay'
    ],
    correctAnswer: 'Trừ 5 điểm',
    explanation: 'Lớp trực nhật muộn hoặc bẩn thuộc lỗi nghiêm trọng ảnh hưởng chất lượng giờ học, quy định Liên đội chuẩn trừ 5 điểm vào thi đua ngày của chi đội đó.',
    difficulty: 'medium'
  },
  {
    id: 'q7',
    subjectId: 's2',
    content: 'Đội viên Sao Đỏ trực tuần có quyền tự ý thay đổi thang điểm trừ do Liên đội ban hành không?',
    type: 'single',
    options: [
      'Không, phải áp dụng đúng biểu điểm thi đua đã được phê duyệt',
      'Có quyền tự ý thay đổi nếu lớp vi phạm có thái độ thách thức',
      'Có quyền nhân đôi điểm trừ vào ngày thứ Sáu',
      'Có thể châm chước giảm nhẹ điểm trừ theo cảm xúc cá nhân'
    ],
    correctAnswer: 'Không, phải áp dụng đúng biểu điểm thi đua đã được phê duyệt',
    explanation: 'Để đảm bảo tính minh bạch và công bằng, Đội Sao Đỏ phải tuân thủ nghiêm ngặt bảng tiêu chí thi đua do Giáo viên Tổng phụ trách Đội ban hành.',
    difficulty: 'easy'
  },
  {
    id: 'q8',
    subjectId: 's2',
    content: 'Nếu lớp được phân công trực tuần mà không hoàn thành tốt việc giám sát cổng trường, Liên đội có thể xử lý như thế nào?',
    type: 'single',
    options: [
      'Trừ điểm thi đua tuần của chi đội trực và nhắc nhở phê bình trong buổi Chào cờ',
      'Bắt buộc cả lớp trực tuần học bù vào ngày chủ nhật',
      'Đình chỉ học tập đối với ban cán sự lớp trực tuần',
      'Không xử lý vì trực tuần là hoạt động tự nguyện'
    ],
    correctAnswer: 'Trừ điểm thi đua tuần của chi đội trực và nhắc nhở phê bình trong buổi Chào cờ',
    explanation: 'Trực tuần là trách nhiệm tập thể của chi đội được giao. Việc lơ là trách nhiệm sẽ bị trừ điểm thi đua tuần của chính chi đội đó và nhắc nhở phê bình dưới cờ.',
    difficulty: 'medium'
  },

  // Subject 3: Lịch sử Đội & Gương anh hùng
  {
    id: 'q9',
    subjectId: 's3',
    content: 'Đội Thiếu niên Tiền phong Hồ Chí Minh được thành lập vào ngày, tháng, năm nào và ở đâu?',
    type: 'single',
    options: [
      '15/05/1941 tại Cao Bằng',
      '19/05/1941 tại Hà Nội',
      '03/02/1930 tại Hồng Kông',
      '26/03/1931 tại Tuyên Quang'
    ],
    correctAnswer: '15/05/1941 tại Cao Bằng',
    explanation: 'Đội Thiếu niên Cứu quốc (nay là Đội TNCS Hồ Chí Minh) được thành lập ngày 15/5/1941 tại thôn Nà Mạ, xã Trường Hà, huyện Hà Quảng, tỉnh Cao Bằng.',
    difficulty: 'easy'
  },
  {
    id: 'q10',
    subjectId: 's3',
    content: 'Ai là người Đội trưởng đầu tiên của Đội Thiếu niên Tiền phong Hồ Chí Minh?',
    type: 'single',
    options: [
      'Nông Văn Dền (Kim Đồng)',
      'Nông Văn Thàn (Cao Sơn)',
      'Lý Tự Trọng',
      'Võ Thị Sáu'
    ],
    correctAnswer: 'Nông Văn Dền (Kim Đồng)',
    explanation: 'Người đội trưởng đầu tiên là anh Kim Đồng (tên thật là Nông Văn Dền), thuộc dân tộc Nùng ở tỉnh Cao Bằng.',
    difficulty: 'easy'
  },
  {
    id: 'q11',
    subjectId: 's3',
    content: 'Đội Thiếu niên Tiền phong Hồ Chí Minh đã đổi tên bao nhiêu lần trước khi mang tên gọi hiện nay?',
    type: 'single',
    options: [
      '4 lần',
      '3 lần',
      '5 lần',
      '6 lần'
    ],
    correctAnswer: '4 lần',
    explanation: 'Đội đã đổi tên 4 lần: 1. Đội Thiếu niên Cứu quốc; 2. Đội Thiếu niên Tháng Tám; 3. Đội Thiếu niên Tiền phong Việt Nam; 4. Đội Thiếu niên Tiền phong Hồ Chí Minh (từ năm 1970 đến nay).',
    difficulty: 'hard'
  },
  {
    id: 'q12',
    subjectId: 's3',
    content: 'Lời hứa của Đội viên khi vào Đội luôn gắn liền với phong trào nổi tiếng nào của Chủ tịch Hồ Chí Minh dạy thiếu niên nhi đồng?',
    type: 'single',
    options: [
      '5 điều Bác Hồ dạy',
      'Kế hoạch nhỏ',
      'Nghìn việc tốt',
      'Áo ấm tặng bạn'
    ],
    correctAnswer: '5 điều Bác Hồ dạy',
    explanation: 'Lời hứa của Đội viên bao gồm thực hiện tốt "5 điều Bác Hồ dạy Thiếu niên, Nhi đồng", tuân thủ Điều lệ Đội và phấn đấu trở thành Đoàn viên.',
    difficulty: 'easy'
  }
];

export const INITIAL_SESSIONS: TrainingSession[] = [
  { id: 'sess1', subjectId: 's1', score: 10, totalQuestions: 4, correctAnswers: 4, timeSpent: 45, date: '2026-06-25' },
  { id: 'sess2', subjectId: 's2', score: 7.5, totalQuestions: 4, correctAnswers: 3, timeSpent: 65, date: '2026-06-26' }
];

export const INITIAL_PROGRESS = {
  totalAttempts: 2,
  averageScore: 8.75,
  streakDays: 3,
  weakTopics: ['Sổ tay Sao Đỏ & Chấm điểm']
};

export const INITIAL_WEEKS: SchoolWeek[] = Array.from({ length: 36 }, (_, i) => {
  const startDate = new Date(2026, 8, 5); // 05/09/2026 (Tháng 8 vì index bắt đầu từ 0)
  startDate.setDate(startDate.getDate() + i * 7);
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + 6);
  
  // Format YYYY-MM-DD
  const formatTime = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  return {
    week: i + 1,
    startDate: formatTime(startDate),
    endDate: formatTime(endDate)
  };
});
