# Nhật ký giao việc: màn hình việc theo trạng thái

Mỗi lượt gửi yêu cầu cho agent (phần A, B, C) ghi một dòng; cột Lượt đánh số 1, 2, 3... theo thứ tự gửi. Phần D tự làm: ghi một dòng, cột Lượt ghi `-`, cột Chế độ ghi `Không dùng agent`.

| Lượt | Phần | Commit trước khi giao | Chế độ | Tệp agent đổi | Kết quả npm test | Quyết định | Lý do và bằng chứng |
|---|---|---|---|---|---|---|---|
| 1 | A | `a940ba9` | Hỏi trước (Manual) | `src/filters.js` | tests 14, pass 7, fail 7 | Giữ | Diff chỉ thay thân hàm `filterByStatus` ở `src/filters.js` (+8/-1 dòng); 3 test phần A và 4 test cũ qua; thử `node -e` với `' Done '` ra `['T3']`, không truyền/null/số trả mảng mới đủ 6 việc (`!== tasks`), `done: 'false'` và `done: 1` tính là chưa xong |
| 2 | B | `377299c` | Hỏi trước (Manual) | `src/report.js` | tests 14, pass 9, fail 5 | Giữ | Diff chỉ thêm thân hàm `countOverdueByAssignee` ở `src/report.js` (+22/-1 dòng), dùng `getFullYear`/`getMonth`/`getDate` theo giờ máy; 2 test phần B qua; thử `node -e` lúc `00:30` ngày `08/12` ra `{ Nam: 2, Linh: 1, 'Chưa giao': 1 }`, tên `'  Nam  '`, hạn rỗng `''`, `done: 'false'` và `now` sai ném lỗi `'Thời điểm không hợp lệ'` |
| 3 | C | `8bbb9b6` | Hỏi trước (Manual) | `src/tasks.js` | tests 14, pass 12, fail 2 | Giữ | Diff chỉ thay thân hàm `renameTask` ở `src/tasks.js` (+14/-1 dòng); 3 test phần C qua; thử `node -e` với `'   '` và `null` ném `'Tiêu đề phải là chuỗi khác rỗng'`, 61 ký tự ném `'Tiêu đề tối đa 60 ký tự'`, đúng 60 ký tự có khoảng trắng hai đầu được trim và giữ nguyên danh sách gốc |
| - | D | `f4a022e` | Không dùng agent | `src/tabs.js` | tests 14, pass 14, fail 0 | Giữ | Tự viết hàm `renderTabs` trong `src/tabs.js` (+16/-1 dòng); toàn bộ 14/14 test qua; thử `node -e` với `'ACTIVE'` ra `'Tất cả (6) · [Đang làm (5)] · Đã xong (1)'`, giá trị lạ/null mặc định chọn Tất cả, dữ liệu `done: 'false'` và `done: 1` đếm vào Đang làm |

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

### Lượt 2

Chỉ sửa tệp `src/report.js` (không sửa bất kỳ tệp nào khác, không dùng thư viện ngoài).
Cài đặt hàm `countOverdueByAssignee(tasks, now)` theo đúng các quy tắc sau:
- Kiểm tra `now`: nếu `now` không phải đối tượng `Date` hợp lệ (ví dụ `undefined`, `null`, chuỗi, số, hoặc `Date` có `Number.isNaN(now.getTime())`) thì ném `new Error('Thời điểm không hợp lệ')`.
- Xác định ngày hiện tại theo giờ cục bộ của máy từ `now` (`getFullYear`, `getMonth() + 1`, `getDate`) dạng `YYYY-MM-DD`, không dùng `toISOString()` để đảm bảo đúng ở mọi múi giờ và mọi thời điểm trong ngày (ví dụ `00:30` sáng).
- Việc đã xong khi và chỉ khi `done === true`; mọi giá trị khác (`false`, thiếu `done`, `'false'`, `1`) là chưa xong.
- Việc quá hạn là việc chưa xong và có `due` dạng `YYYY-MM-DD` nhỏ hơn ngày hiện tại theo giờ máy. Việc có hạn đúng ngày hôm nay chưa quá hạn. Hạn trống (`null`, `''`, khoảng trắng, không có trường `due`) không tính.
- Tên người phụ trách (`assignee`): bỏ khoảng trắng hai đầu; nếu trống hoặc không có (`null`, `''`, toàn dấu cách, không có trường `assignee`) thì ghi là `'Chưa giao'`.
- Trả về đối tượng `{ [tên]: số_việc_quá_hạn }`, chỉ gồm những người có ít nhất 1 việc quá hạn (không ai có thì trả `{}`). Không làm thay đổi danh sách `tasks` hay các đối tượng bên trong.

### Lượt 3

Chỉ sửa tệp `src/tasks.js` (giữ nguyên mảng `tasks`, hàm `markDone` và `module.exports`, không sửa tệp khác).
Cài đặt hàm `renameTask(list, id, newTitle)` trả về danh sách mới trong đó việc có mã `id` mang tiêu đề mới đã bỏ khoảng trắng hai đầu (`trim`), các trường khác của việc đó và các việc còn lại giữ nguyên:
- Nếu `newTitle` không phải chuỗi (`typeof newTitle !== 'string'`) hoặc rỗng sau khi bỏ khoảng trắng hai đầu: ném `new Error('Tiêu đề phải là chuỗi khác rỗng')`.
- Nếu tiêu đề sau khi bỏ khoảng trắng hai đầu dài hơn 60 ký tự (`> 60`): ném `new Error('Tiêu đề tối đa 60 ký tự')`.
- Nếu trong `list` không có việc nào có `t.id === id`: ném `new Error(\`Không có việc \${id}\`)` (ví dụ `'Không có việc T9'`).
- Danh sách gốc `list` và các đối tượng việc gốc tuyệt đối không bị thay đổi trong mọi trường hợp (kể cả khi thành công hay khi ném lỗi).
