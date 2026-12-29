import React from "react";
import { beforeEach, describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import DepartmentsPage from "../pages/DepartmentsPage";
import {
  initialDepartments,
  validateDepartment,
} from "../features/departments/data";
import { useDepartmentStore } from "../stores/departmentStore";

beforeEach(() => {
  localStorage.clear();
  useDepartmentStore.setState({
    departments: structuredClone(initialDepartments),
  });
});

describe("Giao diện phòng ban", () => {
  it("lọc thành viên theo phòng ban và tìm kiếm không dấu", async () => {
    const user = userEvent.setup();
    render(<DepartmentsPage />);
    await user.click(screen.getByRole("button", { name: /Ban điều hành/ }));
    expect(within(screen.getByRole("table")).getAllByRole("row")).toHaveLength(
      2,
    );
    expect(
      screen.queryByRole("button", { name: "Xem Frontend Agent" }),
    ).toBeNull();
    await user.click(screen.getByRole("button", { name: /Tất cả phòng ban/ }));
    await user.type(
      screen.getByRole("textbox", { name: "Tìm kiếm Agent" }),
      "ky thuat",
    );
    expect(within(screen.getByRole("table")).getAllByRole("row")).toHaveLength(
      8,
    );
    await user.clear(screen.getByRole("textbox", { name: "Tìm kiếm Agent" }));
    await user.type(
      screen.getByRole("textbox", { name: "Tìm kiếm Agent" }),
      "TECH-03",
    );
    expect(
      screen.getByRole("button", { name: "Xem Backend Agent" }),
    ).toBeTruthy();
    expect(within(screen.getByRole("table")).getAllByRole("row")).toHaveLength(
      2,
    );
  });

  it("hiển thị trạng thái trống và xóa bộ lọc", async () => {
    const user = userEvent.setup();
    render(<DepartmentsPage />);
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Lọc trạng thái" }),
      "paused",
    );
    expect(screen.getByText("Không tìm thấy Agent")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Xóa bộ lọc" }));
    expect(within(screen.getByRole("table")).getAllByRole("row")).toHaveLength(
      9,
    );
  });

  it("tạo phòng ban, lưu localStorage và chỉnh sửa tên", async () => {
    const user = userEvent.setup();
    render(<DepartmentsPage />);
    await user.click(screen.getByRole("button", { name: "Tạo phòng ban" }));
    const dialog = screen.getByRole("dialog");
    await user.click(
      within(dialog).getByRole("button", { name: "Tạo phòng ban" }),
    );
    expect(screen.getByRole("alert").textContent).toBe("Nhập tên phòng ban.");
    await user.type(
      within(dialog).getByLabelText(/Tên phòng ban/),
      "Phòng nghiên cứu",
    );
    await user.click(
      within(dialog).getByRole("button", { name: "Tạo phòng ban" }),
    );
    expect(screen.getByText("Chưa có Agent trong phòng ban")).toBeTruthy();
    expect(
      JSON.parse(localStorage.getItem("agent-office-departments-v1")).state
        .departments,
    ).toHaveLength(3);
    await user.click(
      screen.getByRole("button", { name: "Chỉnh sửa phòng ban" }),
    );
    await user.clear(screen.getByLabelText(/Tên phòng ban/));
    await user.type(screen.getByLabelText(/Tên phòng ban/), "Phòng sản phẩm");
    await user.click(screen.getByRole("button", { name: "Lưu thay đổi" }));
    expect(
      screen.getByRole("heading", { name: /Phòng sản phẩm/ }),
    ).toBeTruthy();
    expect(useDepartmentStore.getState().departments).toHaveLength(3);
    const saved = localStorage.getItem("agent-office-departments-v1");
    useDepartmentStore.setState({ departments: [] });
    localStorage.setItem("agent-office-departments-v1", saved);
    await useDepartmentStore.persist.rehydrate();
    expect(useDepartmentStore.getState().departments).toHaveLength(3);
    expect(useDepartmentStore.getState().departments[2].name).toBe(
      "Phòng sản phẩm",
    );
  });

  it("mở chi tiết từ bảng và sơ đồ tổ chức", async () => {
    const user = userEvent.setup();
    render(<DepartmentsPage />);
    await user.click(
      screen.getByRole("button", { name: "Xem Frontend Agent" }),
    );
    expect(
      within(screen.getByRole("dialog")).getByText("TECH-02"),
    ).toBeTruthy();
    expect(
      within(screen.getByRole("dialog")).getByText("Thiết lập bên dưới"),
    ).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Đóng cửa sổ" }));
    await user.click(screen.getByRole("tab", { name: "Cơ cấu tổ chức" }));
    expect(screen.getByText("Giám đốc")).toBeTruthy();
    await user.click(
      screen.getByRole("button", { name: "CEO Agent, Trưởng phòng" }),
    );
    expect(screen.getByRole("dialog")).toBeTruthy();
  });

  it("sắp xếp A–Z và khôi phục thứ tự ban đầu", async () => {
    const user = userEvent.setup();
    render(<DepartmentsPage />);
    await user.click(
      screen.getByRole("button", { name: "Sắp xếp tên Agent A đến Z" }),
    );
    expect(
      within(screen.getByRole("table")).getAllByRole("row")[1].textContent,
    ).toContain("Backend Agent");
    await user.click(
      screen.getByRole("button", { name: "Sắp xếp tên Agent A đến Z" }),
    );
    expect(
      within(screen.getByRole("table")).getAllByRole("row")[1].textContent,
    ).toContain("CEO Agent");
  });

  it("chuyển chế độ xem bằng bàn phím", async () => {
    const user = userEvent.setup();
    render(<DepartmentsPage />);
    screen.getByRole("tab", { name: "Danh sách phòng ban" }).focus();
    await user.keyboard("{ArrowRight}");
    expect(
      screen
        .getByRole("tab", { name: "Cơ cấu tổ chức" })
        .getAttribute("aria-selected"),
    ).toBe("true");
    expect(document.activeElement.id).toBe("organization-tab");
    await user.keyboard("{Home}");
    expect(screen.getByRole("table")).toBeTruthy();
    expect(document.activeElement.id).toBe("members-tab");
  });
});

describe("Validation tên phòng ban", () => {
  it("chặn trùng tên không dấu và bỏ qua chính phòng đang sửa", () => {
    expect(
      validateDepartment(
        { name: "phong ky thuat", description: "" },
        initialDepartments,
      ),
    ).toBe("Tên phòng ban đã tồn tại.");
    expect(
      validateDepartment(
        initialDepartments[1],
        initialDepartments,
        "engineering",
      ),
    ).toBe("");
    expect(
      validateDepartment({ name: "x".repeat(61), description: "" }, []),
    ).toContain("60");
    expect(
      validateDepartment(
        { name: "Phòng mới", description: "x".repeat(241) },
        [],
      ),
    ).toContain("240");
  });
});
