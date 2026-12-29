export const initialDepartments = [
  {
    id: "executive",
    name: "Ban điều hành",
    description:
      "Định hướng mục tiêu, lập kế hoạch và điều phối toàn bộ tổ chức.",
    leadId: "ceo",
    code: "ĐH",
  },
  {
    id: "engineering",
    name: "Phòng kỹ thuật",
    description: "Thiết kế, phát triển và đảm bảo chất lượng sản phẩm.",
    leadId: "tech-lead",
    code: "KT",
  },
];

export const agents = [
  {
    id: "ceo",
    name: "CEO Agent",
    role: "Chief Executive Officer",
    departmentId: "executive",
    initials: "CE",
    desk: "CEO-01",
    status: "ready",
    responsibilities: [
      "Tiếp nhận và chuẩn hóa yêu cầu từ Giám đốc.",
      "Lập kế hoạch, điều phối Tech Lead và tổng hợp báo cáo.",
    ],
  },
  {
    id: "tech-lead",
    name: "Tech Lead Agent",
    role: "Technical Lead",
    departmentId: "engineering",
    initials: "TL",
    desk: "TECH-01",
    status: "ready",
    responsibilities: [
      "Thiết kế kiến trúc và phân chia nhiệm vụ kỹ thuật.",
      "Quản lý phụ thuộc, giám sát chất lượng và tổng hợp kết quả.",
    ],
  },
  {
    id: "frontend",
    name: "Frontend Agent",
    role: "Frontend Developer",
    departmentId: "engineering",
    initials: "FE",
    desk: "TECH-02",
    status: "ready",
    responsibilities: [
      "Xây dựng giao diện, component và quản lý state.",
      "Tích hợp API, kiểm tra responsive và tối ưu trải nghiệm.",
    ],
  },
  {
    id: "backend",
    name: "Backend Agent",
    role: "Backend Developer",
    departmentId: "engineering",
    initials: "BE",
    desk: "TECH-03",
    status: "ready",
    responsibilities: [
      "Xây dựng REST API và xử lý nghiệp vụ.",
      "Triển khai validation, phân quyền và tích hợp dữ liệu.",
    ],
  },
  {
    id: "database",
    name: "Database Agent",
    role: "Database Engineer",
    departmentId: "engineering",
    initials: "DB",
    desk: "TECH-04",
    status: "ready",
    responsibilities: [
      "Thiết kế schema, quan hệ dữ liệu và migration.",
      "Tối ưu truy vấn và kiểm tra tính toàn vẹn dữ liệu.",
    ],
  },
  {
    id: "qa",
    name: "QA Agent",
    role: "Quality Assurance",
    departmentId: "engineering",
    initials: "QA",
    desk: "TECH-05",
    status: "ready",
    responsibilities: [
      "Xây dựng test case và kiểm thử chức năng, API.",
      "Phát hiện lỗi, kiểm tra edge case và lập báo cáo.",
    ],
  },
  {
    id: "code-review",
    name: "Code Review Agent",
    role: "Code Reviewer",
    departmentId: "engineering",
    initials: "CR",
    desk: "TECH-06",
    status: "ready",
    responsibilities: [
      "Kiểm tra logic, bảo mật và chất lượng mã nguồn.",
      "Đề xuất refactor, chấp nhận hoặc yêu cầu chỉnh sửa.",
    ],
  },
  {
    id: "devops",
    name: "DevOps Agent",
    role: "DevOps Engineer",
    departmentId: "engineering",
    initials: "DO",
    desk: "TECH-07",
    status: "ready",
    responsibilities: [
      "Quản lý môi trường, Docker và CI/CD.",
      "Kiểm tra build, cấu hình triển khai và theo dõi vận hành.",
    ],
  },
];

export const normalizeText = (value) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();

export function validateDepartment(values, departments, editingId) {
  if (!values.name.trim()) return "Nhập tên phòng ban.";
  if (values.name.trim().length > 60)
    return "Tên phòng ban không được vượt quá 60 ký tự.";
  if (
    departments.some(
      (department) =>
        department.id !== editingId &&
        normalizeText(department.name) === normalizeText(values.name),
    )
  )
    return "Tên phòng ban đã tồn tại.";
  if (values.description.trim().length > 240)
    return "Mô tả không được vượt quá 240 ký tự.";
  return "";
}
