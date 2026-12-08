# Nhật ký giao việc: màn hình việc theo trạng thái

Mỗi lượt gửi yêu cầu cho agent (phần A, B, C) ghi một dòng; cột Lượt đánh số 1, 2, 3... theo thứ tự gửi. Phần D tự làm: ghi một dòng, cột Lượt ghi `-`, cột Chế độ ghi `Không dùng agent`.

| Lượt | Phần | Commit trước khi giao | Chế độ | Tệp agent đổi | Kết quả npm test | Quyết định | Lý do và bằng chứng |
|---|---|---|---|---|---|---|---|
| 1 | A | `a940ba9` | Hỏi trước (Manual) | `src/filters.js` | tests 14, pass 7, fail 7 | Giữ | Diff chỉ thay thân hàm `filterByStatus` ở `src/filters.js` (+8/-1 dòng); 3 test phần A và 4 test cũ qua; thử `node -e` với `' Done '` ra `['T3']`, không truyền/null/số trả mảng mới đủ 6 việc (`!== tasks`), `done: 'false'` và `done: 1` tính là chưa xong |

## Yêu cầu đã gửi

Chép nguyên văn từng yêu cầu đã gửi cho agent, mỗi lượt một mục `### Lượt n`.

### Lượt 1

Chỉ sửa tệp `src/filters.js` (không sửa bất kỳ tệp nào khác, giữ nguyên `todayLocal`, `overdue` và `module.exports`).
Cài đặt hàm `filterByStatus(tasks, status)` theo đúng các quy tắc nghiệp vụ sau:
- Quy ước trạng thái hoàn thành: một việc chỉ được coi là đã xong khi và chỉ khi `done === true`; mọi giá trị khác (`false`, không có trường `done`, chuỗi `'false'`, số `1`, `null`...) đều là chưa xong.
- Chuẩn hóa `status`: nếu là chuỗi thì bỏ khoảng trắng hai đầu (`trim`) và không phân biệt chữ hoa chữ thường (`' Done '` giống `'done'`).
- `'all'`: trả về mọi việc; `'active'`: trả về các việc chưa xong; `'done'`: trả về các việc đã xong.
- Nếu `status` mang giá trị khác ba giá trị trên (kể cả không truyền, `null`, số, chuỗi lạ) thì trả về mọi việc như `'all'`, không báo lỗi.
- Luôn trả về một mảng mới (`slice`/`filter`), giữ nguyên thứ tự ban đầu, tuyệt đối không làm thay đổi mảng `tasks` hay các đối tượng việc bên trong.
