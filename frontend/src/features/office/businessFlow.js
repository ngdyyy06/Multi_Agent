// Role relationships are symmetric for discussion; reporting follows the hierarchy.
const links = [
  ["ceo", "tech-lead", "Mục tiêu, phân công và báo cáo tiến độ"],
  ["tech-lead", "frontend", "Phân công và làm rõ giao diện"],
  ["tech-lead", "backend", "Phân công và thống nhất kiến trúc API"],
  ["tech-lead", "database", "Kế hoạch dữ liệu"],
  ["tech-lead", "code-review", "Tiêu chí chất lượng mã"],
  ["tech-lead", "qa", "Kế hoạch kiểm thử và báo cáo lỗi"],
  ["tech-lead", "devops", "Kế hoạch triển khai"],
  ["frontend", "backend", "Thống nhất hợp đồng API"],
  ["backend", "database", "Thiết kế schema và truy vấn"],
  ["code-review", "frontend", "Rà soát mã giao diện"],
  ["code-review", "backend", "Rà soát mã dịch vụ"],
  ["qa", "frontend", "Kiểm thử giao diện và tái hiện lỗi"],
  ["qa", "backend", "Kiểm thử API và xác nhận lỗi"],
  ["qa", "code-review", "Đối chiếu lỗi và chất lượng mã"],
  ["devops", "backend", "Kiểm tra bản build và triển khai"],
  ["devops", "database", "Migration, sao lưu và môi trường dữ liệu"],
];
export function collaborationFor(from, to) {
  return (
    links.find(
      ([a, b]) => (a === from && b === to) || (a === to && b === from),
    )?.[2] || null
  );
}
export const businessTours = [
  ["tech-lead", "ceo", "Nhận mục tiêu và ưu tiên từ CEO"],
  ["frontend", "backend", "Thống nhất hợp đồng API"],
  ["backend", "database", "Chốt schema và truy vấn"],
  ["code-review", "frontend", "Rà soát thay đổi giao diện"],
  ["qa", "backend", "Tái hiện và xác nhận lỗi API"],
  ["devops", "backend", "Kiểm tra bản build trước triển khai"],
  ["qa", "tech-lead", "Báo cáo kết quả kiểm thử"],
  ["tech-lead", "ceo", "Báo cáo tiến độ và vướng mắc"],
];
export const workflowPhases = [
  {
    id: "ceo",
    animation: "reading",
    label: "CEO tiếp nhận yêu cầu",
    seconds: 4,
  },
  { id: "tech-lead", target: "ceo", label: "Tech Lead nhận việc từ CEO" },
  {
    id: "tech-lead",
    target: "frontend",
    label: "Tech Lead phân công Frontend",
  },
  {
    id: "frontend",
    target: "backend",
    label: "Frontend và Backend thống nhất API",
  },
  {
    id: "backend",
    target: "database",
    label: "Backend và Database thiết kế dữ liệu",
  },
  {
    ids: ["frontend", "backend", "database"],
    animation: "typing",
    label: "Đội phát triển thực hiện",
    seconds: 6,
  },
  { id: "code-review", target: "frontend", label: "Code Review rà soát" },
  { id: "qa", target: "backend", label: "QA kiểm thử API" },
  { id: "qa", target: "tech-lead", label: "QA báo cáo kết quả kiểm thử" },
  { id: "devops", target: "backend", label: "DevOps chuẩn bị triển khai" },
  { id: "tech-lead", target: "ceo", label: "Tech Lead báo cáo CEO" },
  {
    id: "ceo",
    animation: "reporting",
    label: "CEO tổng hợp báo cáo",
    seconds: 4,
  },
];
