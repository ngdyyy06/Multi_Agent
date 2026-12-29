const string = (description) => ({ type: "string", description });
const tool = (
  name,
  description,
  properties,
  required = Object.keys(properties),
) => ({
  type: "function",
  function: {
    name,
    description,
    parameters: {
      type: "object",
      properties,
      required,
      additionalProperties: false,
    },
  },
});

export const workerTools = [
  tool(
    "list_files",
    "Liệt kê file trong workspace dự án, không đọc bí mật/dependency.",
    {
      path: string("Thư mục tương đối; . là gốc"),
      depth: { type: "integer", minimum: 0, maximum: 3 },
    },
  ),
  tool(
    "read_file",
    "Đọc file nguồn văn bản để hiểu dự án hoặc chỉnh sửa chính xác.",
    { path: string("Đường dẫn tương đối") },
  ),
  tool(
    "write_file",
    "Tạo hoặc sửa file thật. Cần đọc file hiện tại và cung cấp nội dung cũ chính xác để tránh ghi đè thay đổi khác.",
    {
      path: string("Đường dẫn tương đối"),
      content: string("Toàn bộ nội dung mới"),
      expectedContent: {
        type: ["string", "null"],
        description:
          "Toàn bộ nội dung từ read_file; null chỉ khi tạo file chưa tồn tại",
      },
    },
  ),
  tool(
    "run_checks",
    "Chạy npm script test/build/lint/typecheck thật. Đọc exitCode và output, sửa lỗi rồi kiểm tra lại. Không có shell tùy ý.",
    {
      check: { type: "string", enum: ["test", "build", "lint", "typecheck"] },
      cwd: string("Thư mục tương đối có package.json; . là gốc"),
    },
  ),
  tool(
    "ask_agent",
    "Nhờ Agent chuyên môn khác xử lý câu hỏi hoặc sửa một vấn đề, nhận kết quả trong ngữ cảnh riêng của họ. Tránh hỏi vòng hoặc giao lại toàn bộ nhiệm vụ.",
    {
      agentId: string("ID Agent khác đang bật"),
      message: string("Yêu cầu cụ thể, có đường dẫn và bằng chứng lỗi nếu có"),
    },
  ),
  tool(
    "remember",
    "Lưu một sự kiện, quyết định kỹ thuật hoặc sở thích người dùng vào bộ nhớ riêng của bạn cho dự án này. Không lưu mật khẩu, suy luận nội bộ hoặc lời khẳng định chưa kiểm chứng.",
    { note: string("Ghi chú ngắn, tối đa 2000 ký tự") },
  ),
  tool(
    "finish_task",
    "Kết thúc bằng kết quả có thể kiểm chứng hoặc nêu rõ vướng mắc. Không báo đã hoàn thành khi test còn lỗi.",
    {
      outcome: { type: "string", enum: ["completed", "blocked"] },
      summary: string(
        "Báo cáo kết quả ngắn cho người dùng, dựa trên công cụ; không viết suy luận nội bộ",
      ),
    },
  ),
];

export const plannerTool = tool(
  "submit_plan",
  "Giao các nhiệm vụ cụ thể cho Agent chuyên môn; mô tả hành động, phụ thuộc và tiêu chí nghiệm thu. Đây là kế hoạch công khai cho người dùng.",
  {
    summary: string("Mục tiêu và cách nghiệm thu ngắn gọn"),
    tasks: {
      type: "array",
      minItems: 1,
      maxItems: 12,
      items: {
        type: "object",
        properties: {
          id: string("ID duy nhất, ví dụ implement-ui"),
          agentId: string("ID Agent chuyên môn đang bật, không phải ceo"),
          title: string("Tên việc ngắn"),
          instructions: string(
            "Việc cụ thể và tiêu chí nghiệm thu, không chứa suy luận nội bộ",
          ),
          dependsOn: { type: "array", items: { type: "string" } },
        },
        required: ["id", "agentId", "title", "instructions", "dependsOn"],
        additionalProperties: false,
      },
    },
  },
);

export function validatePlan(value, agents) {
  if (
    !value ||
    typeof value.summary !== "string" ||
    !value.summary.trim() ||
    value.summary.length > 4000 ||
    !Array.isArray(value.tasks) ||
    !value.tasks.length ||
    value.tasks.length > 12
  )
    throw Error("CEO trả về kế hoạch không hợp lệ.");
  const ids = new Set(value.tasks.map((task) => task?.id));
  if (ids.size !== value.tasks.length)
    throw Error("ID nhiệm vụ trong kế hoạch bị trùng.");
  for (const task of value.tasks) {
    if (
      !task ||
      typeof task.id !== "string" ||
      !/^[\w-]{1,60}$/.test(task.id) ||
      !agents.some(
        (agent) =>
          agent.id === task.agentId && agent.enabled && agent.id !== "ceo",
      ) ||
      typeof task.title !== "string" ||
      !task.title.trim() ||
      task.title.length > 200 ||
      typeof task.instructions !== "string" ||
      !task.instructions.trim() ||
      task.instructions.length > 8000 ||
      !Array.isArray(task.dependsOn) ||
      task.dependsOn.length > 12 ||
      task.dependsOn.some((id) => id === task.id || !ids.has(id))
    )
      throw Error(
        "Nhiệm vụ, Agent hoặc phụ thuộc trong kế hoạch không hợp lệ.",
      );
  }
  const visited = new Set();
  while (visited.size < value.tasks.length) {
    const next = value.tasks.find(
      (task) =>
        !visited.has(task.id) && task.dependsOn.every((id) => visited.has(id)),
    );
    if (!next) throw Error("Kế hoạch có phụ thuộc vòng.");
    visited.add(next.id);
  }
  return value;
}
