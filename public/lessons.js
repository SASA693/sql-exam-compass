const lessons=[
{title:'إنشاء القاعدة والجداول',en:'Database & Tables',desc:'CREATE و USE وأنواع البيانات وتعديل الجدول.',rule:'اختار نوع البيانات المناسب لكل عمود. اعمل الجدول الأب قبل الجدول اللي فيه المفتاح الأجنبي.',code:'CREATE TABLE Departments (\n  DepartmentID INT PRIMARY KEY,\n  DepartmentName NVARCHAR(100) NOT NULL\n);',task:'اعرض أسماء وأرقام الأقسام من جدول Departments.',answer:'SELECT DepartmentID, DepartmentName FROM Departments;',hint:'ابدأ بـ SELECT وحدد العمودين.'},
{title:'القيود والمفاتيح',en:'Constraints',desc:'PRIMARY KEY و FOREIGN KEY و UNIQUE و CHECK و DEFAULT.',rule:'المفتاح الأساسي يميز الصف، والمفتاح الأجنبي بيربطه بجدول تاني. CHECK بيتأكد من شرط على القيمة.',code:'CREATE TABLE Students (\n  StudentID INT PRIMARY KEY,\n  Name NVARCHAR(100) NOT NULL,\n  DepartmentID INT REFERENCES Departments(DepartmentID),\n  Age INT CHECK (Age >= 16)\n);',task:'اعرض الطلاب اللي عمرهم 20 أو أكتر.',answer:'SELECT * FROM Students WHERE Age >= 20;',hint:'استخدم WHERE مع Age.'},
{title:'تعديل البيانات',en:'INSERT · UPDATE · DELETE',desc:'إضافة وتعديل وحذف الصفوف.',rule:'راجع شرط WHERE قبل UPDATE أو DELETE عشان تحدد الصفوف المطلوبة.',code:"INSERT INTO Departments (DepartmentID, DepartmentName)\nVALUES (4, 'Networks');",task:'اعرض الطلاب في القسم رقم 1 قبل ما تعدل بياناتهم.',answer:'SELECT * FROM Students WHERE DepartmentID = 1;',hint:'حدد القسم باستخدام DepartmentID.'},
{title:'الاستعلام والفلترة',en:'SELECT & WHERE',desc:'DISTINCT و TOP و LIKE و IN و BETWEEN و ORDER BY.',rule:'WHERE بتفلتر الصفوف، و ORDER BY بترتب النتيجة. BETWEEN بتشمل الطرفين.',code:"SELECT TOP 3 ProductName, UnitPrice\nFROM Products\nWHERE UnitPrice > 20\nORDER BY UnitPrice DESC;",task:'اعرض أسماء المنتجات اللي سعرها أكبر من 30 مرتبة من الأغلى للأرخص.',answer:'SELECT ProductName, UnitPrice FROM Products WHERE UnitPrice > 30 ORDER BY UnitPrice DESC;',hint:'استخدم ORDER BY UnitPrice DESC.'},
{title:'ربط الجداول',en:'JOINs',desc:'INNER و LEFT و RIGHT و FULL و CROSS و SELF JOIN.',rule:'في INNER JOIN لازم يحصل تطابق. في LEFT JOIN كل صفوف الجدول الشمال بتظهر حتى لو مفيش تطابق.',code:'SELECT p.ProductName, c.CategoryName\nFROM Products AS p\nINNER JOIN Categories AS c ON p.CategoryID = c.CategoryID;',task:'اعرض اسم كل منتج واسم الفئة بتاعته.',answer:'SELECT p.ProductName, c.CategoryName FROM Products p INNER JOIN Categories c ON p.CategoryID = c.CategoryID;',hint:'اربط CategoryID في الجدولين.'},
{title:'الدوال التجميعية',en:'Aggregate Functions',desc:'COUNT و SUM و AVG و MAX و MIN.',rule:'COUNT(*) بيعد الصفوف، و COUNT(column) بيتجاهل NULL. الدوال التجميعية المعتادة بتتجاهل NULL.',code:'SELECT COUNT(*) AS ProductCount, AVG(UnitPrice) AS AvgPrice\nFROM Products;',task:'احسب متوسط سعر المنتجات باسم AvgPrice.',answer:'SELECT AVG(UnitPrice) AS AvgPrice FROM Products;',hint:'استخدم AVG على UnitPrice.'},
{title:'التجميع وشروطه',en:'GROUP BY & HAVING',desc:'تجميع الصفوف وفلترة المجموعات.',rule:'WHERE قبل التجميع، و HAVING بعده. الأعمدة غير المجمعة في SELECT لازم تظهر في GROUP BY.',code:'SELECT CategoryID, COUNT(*) AS Total\nFROM Products\nGROUP BY CategoryID\nHAVING COUNT(*) > 5;',task:'اعرض رقم كل فئة وعدد منتجاتها للفئات اللي فيها أكتر من 5 منتجات.',answer:'SELECT CategoryID, COUNT(*) AS Total FROM Products GROUP BY CategoryID HAVING COUNT(*) > 5;',hint:'استخدم GROUP BY CategoryID وبعدها HAVING.'},
{title:'تطبيق الجامعة',en:'UniversityDB',desc:'تدريب على ربط الطلاب بالأقسام والتسجيلات.',rule:'ابدأ بتحديد الجداول والمفاتيح، وبعدها اكتب الاستعلام واختبر النتيجة.',code:'SELECT s.Name, d.DepartmentName\nFROM Students s JOIN Departments d\nON s.DepartmentID = d.DepartmentID;',task:'اعرض اسم الطالب واسم قسمه.',answer:'SELECT s.Name, d.DepartmentName FROM Students s JOIN Departments d ON s.DepartmentID = d.DepartmentID;',hint:'اربط Students و Departments باستخدام DepartmentID.'}
];
// UniversityDB names follow the supplied review.
for(const i of [0,1,2,7]){
 const l=lessons[i];
 for(const k of ['code','task','answer','hint','rule'])l[k]=l[k].replaceAll('DepartmentID','DeptID').replaceAll('DepartmentName','DeptName');
}
lessons[1].code='CREATE TABLE Students (\n  StudentID INT PRIMARY KEY,\n  FirstName NVARCHAR(30) NOT NULL,\n  DeptID INT REFERENCES Departments(DeptID),\n  Age INT CHECK (Age BETWEEN 16 AND 60)\n);';
lessons[7].code='SELECT s.FirstName, d.DeptName\nFROM Students s JOIN Departments d\nON s.DeptID = d.DeptID;';
lessons[7].answer='SELECT s.FirstName, d.DeptName FROM Students s JOIN Departments d ON s.DeptID = d.DeptID;';
const north=[
['اعرض أسماء المنتجات وأسعارها اللي سعرها أكبر من 30.','SELECT ProductName, UnitPrice FROM Products WHERE UnitPrice > 30;'],
['اعرض الدول المختلفة للعملاء.','SELECT DISTINCT Country FROM Customers;'],
['اعرض أغلى 5 منتجات بالاسم والسعر.','SELECT TOP 5 ProductName, UnitPrice FROM Products ORDER BY UnitPrice DESC;'],
['اعرض العملاء من Germany.','SELECT * FROM Customers WHERE Country = \'Germany\';'],
['اعرض المنتجات اللي اسمها يبدأ بحرف C.','SELECT * FROM Products WHERE ProductName LIKE \'C%\';'],
['اعرض اسم المنتج واسم الفئة.','SELECT p.ProductName, c.CategoryName FROM Products p JOIN Categories c ON p.CategoryID = c.CategoryID;'],
['اعرض اسم العميل ورقم الطلب لكل الطلبات.','SELECT c.CompanyName, o.OrderID FROM Customers c JOIN Orders o ON c.CustomerID = o.CustomerID;'],
['اعرض عدد الطلبات لكل عميل عنده طلبات.','SELECT CustomerID, COUNT(*) AS Total FROM Orders GROUP BY CustomerID;'],
['اعرض الفئات اللي فيها أكتر من 5 منتجات مع عددها.','SELECT CategoryID, COUNT(*) AS Total FROM Products GROUP BY CategoryID HAVING COUNT(*) > 5;'],
['اعرض رقم الطلب ورقم المنتج وحاصل ضرب السعر في الكمية باسم TotalPrice.','SELECT OrderID, ProductID, UnitPrice * Quantity AS TotalPrice FROM [Order Details] ORDER BY OrderID, ProductID;'],
['اعرض متوسط سعر المنتجات لكل فئة.','SELECT CategoryID, AVG(UnitPrice) AS AvgPrice FROM Products GROUP BY CategoryID;'],
['اعرض اسم كل عميل وعدد طلباته، حتى لو معندوش طلبات.','SELECT c.CompanyName, COUNT(o.OrderID) AS Total FROM Customers c LEFT JOIN Orders o ON c.CustomerID = o.CustomerID GROUP BY c.CustomerID, c.CompanyName;'],
['اعرض المنتجات اللي سعرها بين 10 و 20 شامل الطرفين.','SELECT ProductName, UnitPrice FROM Products WHERE UnitPrice BETWEEN 10 AND 20;'],
['اعرض أسماء الموظفين اللي شغالين في London.','SELECT FirstName, LastName FROM Employees WHERE City = \'London\';'],
['اعرض أرقام الطلبات اللي اتشحنت ولسه تاريخ الشحن فيها مش NULL.','SELECT OrderID FROM Orders WHERE ShippedDate IS NOT NULL;'],
['اعرض أسماء الموردين من USA أو UK.','SELECT CompanyName FROM Suppliers WHERE Country IN (\'USA\', \'UK\');'],
['اعرض أعلى وأقل سعر للمنتجات.','SELECT MAX(UnitPrice) AS Highest, MIN(UnitPrice) AS Lowest FROM Products;'],
['اعرض اسم الموظف واسم المدير للموظفين اللي ليهم مدير.','SELECT e.FirstName, m.FirstName FROM Employees e JOIN Employees m ON e.ReportsTo = m.EmployeeID;'],
['اعرض عدد المنتجات في كل فئة مع اسم الفئة.','SELECT c.CategoryName, COUNT(p.ProductID) AS Total FROM Categories c LEFT JOIN Products p ON c.CategoryID = p.CategoryID GROUP BY c.CategoryID, c.CategoryName;']
].map(([task,answer])=>({task,answer,hint:'راجع أسماء الجداول والأعمدة، واختار الأدوات المناسبة من الدرس.'}));
