/* Shared Interactive Visual Animation Engine for Engineering Math */
(function (global) {
  const NS = "http://www.w3.org/2000/svg";

  /* 0-Base Freshman Glossary: assumes only determinants, matrix multiply & basic calculus */
  const BEGINNER_GLOSSARY = [
    { id: "sigdig", term: "有效数字与舍入", cat: "引论",
      plain: "从左往右第一个非零数字起数够 n 位，第 n+1 位四舍五入。",
      intuition: "比如 0.00314159 取 5 位有效数字是 0.0031416（前面的 0 不算数，只起定位作用）。",
      formula: "绝对误差限 ≤ 0.5 × 10^(m−n+1)" },
    { id: "stability", term: "数值稳定性", cat: "引论",
      plain: "算的时候小数点末尾总会有一点点舍入误差；如果后续步骤把它越放越大，算法就“不稳定”。",
      intuition: "正向递推每步乘 5，微尘会滚成雪崩；倒过来每步除以 5，再大的误差也会被压没。",
      formula: "误差传播因子 |q| < 1 稳定，|q| > 1 爆炸" },
    { id: "norm", term: "矩阵范数 ‖A‖₁ / ‖A‖∞ / ‖A‖₂", cat: "线代基础",
      plain: "给整个矩阵量一个“块头大小”（非负数），就像向量的长度一样。",
      intuition: "1-范数是“最胖的一列”（每列取绝对值相加取最大）；∞-范数是“最胖的一行”（每行取绝对值相加取最大）。",
      formula: "‖A‖₁ = max 列绝对值和，‖A‖∞ = max 行绝对值和" },
    { id: "eig", term: "特征值 λ 与谱半径 ρ(A)", cat: "线代基础",
      plain: "矩阵乘在某个特殊方向向量上只拉伸不转弯，拉伸倍数就是特征值 λ；谱半径就是所有 |λ| 里最大的那个。",
      intuition: "大一求特征值只靠你会算的行列式：把对角线减 λ 后令行列式 det(A − λI) = 0 解方程！",
      formula: "det(A − λI) = 0；ρ(A) = max |λᵢ|；对称阵 ‖A‖₂ = ρ(A)" },
    { id: "minor", term: "顺序主子式 Δₖ", cat: "线代基础",
      plain: "从矩阵左上角切出 1×1、2×2、3×3 小方块，分别算它们的行列式！",
      intuition: "名字听起来吓人，其实全是你大一早就学过的行列式：Δ₁=a₁₁，Δ₂=左上角 2×2 行列式，Δ₃=整个 3×3 行列式。",
      formula: "Δ₁ = a₁₁，Δ₂ = |a₁₁ a₁₂; a₂₁ a₂₂|，…" },
    { id: "spd", term: "对称正定矩阵", cat: "线代基础",
      plain: "沿主对角线照镜子完全对称（Aᵀ=A），且特征值全为正数的“极品好矩阵”。",
      intuition: "几何上像一个开口向上的圆碗，一定有唯一最低点。判断它最省事的办法：所有顺序主子式 Δₖ > 0！",
      formula: "A = Aᵀ 且 Δ₁, Δ₂, …, Δₙ > 0（Sylvester 准则）" },
    { id: "lu", term: "LU / Cholesky / 追赶法", cat: "直接法",
      plain: "把方程组矩阵 A 拆成“下三角 L × 上三角 U”，拆完后从上往下、再从下往上一次只解一个未知数。",
      intuition: "解普通方程组像解一团乱麻，解三角方程组像剥洋葱。对称正定用 Cholesky (L Lᵀ)，三对角用追赶法，算得飞快！",
      formula: "Ax = b ⇒ Ly = b（前代）→ Ux = y（回代）" },
    { id: "cond", term: "条件数 Cond(A)", cat: "直接法",
      plain: "衡量方程组有多“玻璃心”：右边数据抖动 1%，解最多会抖动 Cond(A) × 1%。",
      intuition: "条件数接近 1 很稳（良态）；条件数上千上万就是病态矩阵，手算稍微四舍五入解就面目全非。",
      formula: "Cond(A) = ‖A‖·‖A⁻¹‖；对称正定 Cond₂(A) = λ_max / λ_min" },
    { id: "iter", term: "迭代法与收敛判定 ρ(B)<1", cat: "迭代法",
      plain: "先随便猜一个解 x⁽⁰⁾，反复代进公式更新，让它一轮轮逼近真解。",
      intuition: "Jacobi 整轮都用旧值；Gauss-Seidel 刚算出新值立刻用。每轮误差约乘以谱半径 ρ(B)，只有 ρ(B) < 1 才会越缩越小！",
      formula: "x⁽ᵏ⁺¹⁾ = Bx⁽ᵏ⁾ + g 收敛 ⇔ ρ(B) < 1" },
    { id: "sor", term: "SOR 超松弛因子 ω", cat: "迭代法",
      plain: "在 Gauss-Seidel 刚迈出的步子上再乘一个“油门系数” ω，走得更快。",
      intuition: "ω = 1 就是普通 GS；1 < ω < 2 叫超松弛（顺风多迈一点），但 ω ≥ 2 一定会步子太大扯着裆（必发散）。",
      formula: "x_new = (1−ω)x_old + ω·x_GS，收敛必有 0 < ω < 2" },
    { id: "cg", term: "共轭梯度法 CG（A-共轭）", cat: "迭代法",
      plain: "把解对称正定方程组 Ax=b 转化成“找碗底最低点”，每次挑互不打架的方向下山。",
      intuition: "普通最速下降容易走“之”字形锯齿，CG 选的搜索方向满足 pᵢᵀ A pⱼ = 0，n 维空间最多 n 步必精准踩中谷底！",
      formula: "2 阶对称正定方程组，CG 只需 2 步得精确解" },
    { id: "fixedpt", term: "不动点与压缩映射", cat: "非线性求根",
      plain: "把 f(x)=0 改写成 x = φ(x)，求曲线 y = φ(x) 和直线 y = x 的交点。",
      intuition: "如果斜率处处满足 |φ'(x)| ≤ q < 1，就像复印机每次把偏差缩小到 q 倍，随便从哪出发都会被吸进唯一交点！",
      formula: "|φ'(x)| ≤ q < 1 ⇒ 误差界 ≤ q/(1−q) · |xₖ − xₖ₋₁|" },
    { id: "newton", term: "Newton 法 / 割线法 / 收敛阶", cat: "非线性求根",
      plain: "Newton 法在当前点画切线，切线撞到 x 轴的位置就是下一步；割线法用两点连线代替切线（免求导）。",
      intuition: "线性收敛每步多准 1 位小数；二阶收敛（Newton 法）每步准确位数直接翻倍（1→2→4→8 位）！遇到 m 重根乘上 m 就能恢复二阶。",
      formula: "Newton：xₖ₊₁ = xₖ − f(xₖ)/f'(xₖ)；重根乘 m" },
    { id: "steffensen", term: "Aitken Δ² 与 Steffensen 加速", cat: "非线性求根",
      plain: "发现普通迭代像等比数列一样慢慢靠近，直接拿连续 3 个点推算出极限位置，一步跳过去！",
      intuition: "不用求导就能把慢吞吞的一阶迭代直接加速成二阶收敛，相当于“免费版 Newton 法”。",
      formula: "xₖ₊₁ = xₖ − (yₖ−xₖ)² / (zₖ − 2yₖ + xₖ)" },
    { id: "orth", term: "正交矩阵 / Householder / Givens", cat: "特征值与QR",
      plain: "正交矩阵 Q 满足 QᵀQ = I，乘在向量上只旋转或照镜子，绝不改变向量长度和夹角。",
      intuition: "Householder 像架一面镜子把整列下面全拍成 0；Givens 像拧旋钮只转两行把单个元素转成 0，两者都极其稳定！",
      formula: "QᵀQ = I ⇒ ‖Qx‖₂ = ‖x‖₂（保长保角）" },
    { id: "hessqr", term: "上 Hessenberg 与 QR 分解", cat: "特征值与QR",
      plain: "上 Hessenberg 是“几乎上三角”（只在主对角线下方多留一条次对角线）；QR 分解把 A 拆成正交阵 Q × 上三角 R。",
      intuition: "左乘 Q 右乘 Qᵀ 叫正交相似变换，矩阵变稀疏但特征值纹丝不动！Gram-Schmidt 就是把各列减去投影“掰垂直”再除以长度。",
      formula: "B = QAQᵀ 特征值不变；A = QR（Q 列标准正交）" },
    { id: "power", term: "归一化幂法与 Gershgorin 圆盘", cat: "特征值与QR",
      plain: "幂法反复拿 A 乘向量，最大特征值对应的方向会脱颖而出；圆盘定理不用解方程就能在复平面画圈圈住特征值。",
      intuition: "每次乘完 A 除以最大分量（归一化）防止数字溢出；每行对角元当圆心、行外绝对值和当半径画圆，孤立的 1 个圆盘里必有 1 个实特征值！",
      formula: "Dᵢ = { z : |z − aᵢᵢ| ≤ ∑_{j≠i} |aᵢⱼ| }" },
    { id: "interp", term: "Lagrange / 均差 / Newton 插值", cat: "插值与样条",
      plain: "给你几个数据点，找一条次数尽量低的多项式曲线“严丝合缝穿过每一个点”。",
      intuition: "Lagrange 像搭积木（每个基函数在自己点为 1、别人点为 0）；均差就是“斜率、斜率的斜率……”，填完三角表直接抄第一行！",
      formula: "f[xᵢ,…,xᵢ₊ₖ] = (后差 − 前差) / (xᵢ₊ₖ − xᵢ)" },
    { id: "hermite", term: "Hermite 插值", cat: "插值与样条",
      plain: "要求更严格的插值：曲线不仅要穿过给定的点，连每个点处的“切线斜率（导数值）”也要完全一致！",
      intuition: "n 个点加上导数条件共有几个独立方程，就对应几次多项式（比如 2 个点给函数值+导数值共 4 条件 ⇒ 3 次多项式）。",
      formula: "p(xᵢ) = yᵢ 且 p'(xᵢ) = yᵢ'" },
    { id: "spline", term: "自然三次样条与三弯矩 Mⱼ", cat: "插值与样条",
      plain: "高次多项式在区间两端会疯狂甩尾，所以改成“每段相邻点用一根三次曲线平滑接起来”。",
      intuition: "接口处要求高度、斜率、弯曲程度（二阶导 Mⱼ）全部相等；两端放松不掰弯（M₀ = Mₙ = 0）就叫自然样条，解一个三对角方程即可！",
      formula: "Mⱼ = S''(xⱼ)，自然边界 M₀ = Mₙ = 0" },
    { id: "approx", term: "函数内积、法方程与最小二乘", cat: "逼近与拟合",
      plain: "数据有误差或函数太复杂时，不再强求穿过每个点，只求“总误差的平方和（或平方积分）最小”。",
      intuition: "把大一学过的向量点积 ∑aᵢbᵢ 换成定积分 ∫f(x)g(x)dx 就是函数内积；对未知系数求偏导等于 0，就得到线性“法方程组”！",
      formula: "连续 (f,g)=∫f(x)g(x)dx；离散 最小化 ∑(yᵢ−ŷᵢ)²" },
    { id: "linearize", term: "非线性模型对数线性化", cat: "逼近与拟合",
      plain: "遇到弯弯的指数模型 y = c e^{ax}，两边同时取自然对数 ln，瞬间变成直线 z = b + ax！",
      intuition: "拉直后就能直接套 2×2 直线最小二乘法方程组。算完千万别忘了把截距 b 还原成 c = eᵇ！",
      formula: "ln y = ln c + ax（令 z = ln y, b = ln c，最后 c = eᵇ）" },
    { id: "algdeg", term: "求积公式与代数精度", cat: "数值积分",
      plain: "用几个点的函数值加权平均来近似定积分；如果对 1, x, …, xᵐ 都一分不差、到 xᵐ⁺¹ 才出错，代数精度就是 m。",
      intuition: "待定系数法就像配药方：有几个未知权重，就先让公式对 1, x, x²… 精确成立，解完再往后试到不等为止！",
      formula: "R(f) = 精确积分 − 近似公式；R(xᵏ)=0 (k≤m), R(xᵐ⁺¹)≠0" },
    { id: "compint", term: "复合求积与误差界 M₂ / M₄", cat: "数值积分",
      plain: "把整个积分区间切成 n 小段，每段用梯形或 Simpson 再拼起来；步长 h 越小越准。",
      intuition: "梯形误差按 h² 缩小，Simpson 按 h⁴ 缩小（快得多！）。把高阶导数换成区间最大值 M₂, M₄，就能反推出最少要切多少份。",
      formula: "|R_T| ≤ (b−a)h²M₂/12；|R_S| ≤ (b−a)h⁴M₄/2880" },
    { id: "gaussint", term: "带权正交多项式与 Gauss 求积", cat: "数值积分",
      plain: "不固定等距取点，而是把取点位置也当成自由度精心挑选，让 n 个点冲出 2n−1 次超高代数精度！",
      intuition: "最佳取点位置正好是带权正交多项式 ωₙ(x) 的根。Gauss-Legendre 是在 [-1,1] 上算好的现成节点，用前只需线性换元别漏乘 (b−a)/2。",
      formula: "n 点 Gauss 精度 = 2n−1；换元 dx = ((b−a)/2)dt" },
    { id: "romberg", term: "Romberg 外推求积", cat: "数值积分",
      plain: "把步长 h 和步长 h/2 算出的两个粗略梯形结果按比例组合，把主误差项直接抵消掉！",
      intuition: "不用大改算法，只要填一张三角表，第一列是梯形，往右一列 (4下−上)/3 就变 Simpson，再往右 (16下−上)/15 精度暴涨！",
      formula: "T(j,k) = [4ᵏ T(j,k−1) − T(j−1,k−1)] / (4ᵏ − 1)" },
    { id: "ode", term: "ODE 显式 / 隐式与预估-校正", cat: "微分方程",
      plain: "已知起点和每处斜率 y'=f(x,y)，一小步一小步往前画折线逼近整条曲线。",
      intuition: "显式 Euler 只看脚下斜率（1 阶，容易跑偏）；改进 Euler 先探一步看前方斜率，取左右斜率平均再走（2 阶，准几十倍！）。",
      formula: "Euler：yₙ₊₁=yₙ+hfₙ；改进 Euler：yₙ₊₁=yₙ+(h/2)(fₙ+f̄ₙ₊₁)" }
  ];

  const GLOSSARY_BY_ID = Object.fromEntries(BEGINNER_GLOSSARY.map(g => [g.id, g]));

  /* Per-problem plain-Chinese 10-second onboarding for freshmen (all 40 problems) */
  const PROB_PREREQS = {
    "p37-13": { goal: "给 3×3 矩阵量“大小”（1/∞/2 范数）并求最大特征值模长", terms: ["norm", "eig"] },
    "p37-19": { goal: "只用你会算的左上角 1/2/3 阶行列式，判断矩阵是不是“对称正定”", terms: ["minor", "spd"] },
    "p62-2":  { goal: "带“每步留 5 位有效数字”和“挑大数换行”的解方程组消元法", terms: ["sigdig", "lu"] },
    "p62-3":  { goal: "把矩阵拆成下三角 L × 上三角 U，让解方程像剥洋葱一样简单", terms: ["lu"] },
    "p63-6":  { goal: "对称正定矩阵的偷懒分解法：拆成 L × Lᵀ，工作量直接省一半", terms: ["spd", "lu"] },
    "p63-10": { goal: "只有主对角线和紧邻两斜线有数的 7 阶方程组，一条链递推秒解", terms: ["lu"] },
    "p64-11": { goal: "算方程组的“玻璃心指数”——右端微调会让解抖多大", terms: ["norm", "cond", "eig"] },
    "p89-2":  { goal: "从猜一个初值开始，对比“全用旧值”和“现算现用”谁逼近更快", terms: ["iter"] },
    "p90-3":  { goal: "用特征值模长判断：为什么有些方程组越算越跑偏（发散）", terms: ["iter", "eig"] },
    "p90-4":  { goal: "含参数 2×2 方程组，看参数取多大才收敛、GS 比 Jacobi 快几倍", terms: ["iter", "eig"] },
    "p90-6":  { goal: "三阶三对角方程组求收敛参数范围，顺便验证 ρ(GS) = ρ(J)²", terms: ["iter", "eig"] },
    "p90-8":  { goal: "给 Gauss-Seidel 踩“油门” ω，直接套公式选最快的最优 ω_b", terms: ["sor", "spd"] },
    "p91-12": { goal: "把解 2×2 对称正定方程组变成找碗底，2 步不偏不倚直达精确解", terms: ["cg", "spd"] },
    "p115-4": { goal: "画图数清方程有几个根，改写成能“越算越近”的迭代式并控误差", terms: ["fixedpt"] },
    "p115-6": { goal: "用阶梯/蛛网图直观看到：只要斜率绝对值小于 1，去哪都能被吸向根", terms: ["fixedpt"] },
    "p115-8": { goal: "在曲线上画切线找和 x 轴交点，感受位数翻倍的闪电收敛", terms: ["newton"] },
    "p115-9": { goal: "不想求导？拿最近两点连直线（割线）代替切线照样快速找根", terms: ["newton"] },
    "p116-11":{ goal: "二重根会让普通 Newton 变慢，步长乘上重数 2 立刻满血复活", terms: ["newton"] },
    "p148-3": { goal: "用不改长度的“照镜子(Householder)”和“转旋钮(Givens)”把向量后面清零", terms: ["orth"] },
    "p149-5": { goal: "左右夹击做正交变换，把矩阵左下角清零，同时保住特征值不变", terms: ["orth", "hessqr"] },
    "p149-6": { goal: "把歪斜的三列向量依次减去投影“掰垂直”，拆出 A = QR", terms: ["orth", "hessqr"] },
    "p149-7": { goal: "反复用矩阵乘向量并除以最大数，不用解三次方程也能逼出主特征值", terms: ["eig", "power"] },
    "p188-3": { goal: "穿点画多项式估算未知点的值，并把“公式误差+查表四舍五入”全算清", terms: ["interp", "sigdig"] },
    "p188-7": { goal: "一层层算斜率（均差表），抄第一行就能写出穿过所有点的多项式", terms: ["interp"] },
    "p189-9": { goal: "两点定三次曲线：不仅穿过两头，连两头的切线斜率也严丝合缝", terms: ["hermite"] },
    "p189-10":{ goal: "利用零点条件直接因式分解设多项式，两行方程秒杀 Hermite 题", terms: ["hermite"] },
    "p189-14":{ goal: "把 3 段三次小曲线丝滑拼接，解出接口弯曲度 M₁, M₂ 写出分段公式", terms: ["spline"] },
    "p223-6": { goal: "用一条直线去最贴近曲线 eˣ，算 5 个定积分内积解出最佳直线", terms: ["approx"] },
    "p223-9": { goal: "给 8 个带噪声的散点配一条“总体距离最近”的直线", terms: ["approx"] },
    "p223-10":{ goal: "给弯曲的指数曲线 y=ceᵃˣ 两边取 ln 拉直拟合，最后别忘还原 c=eᵇ", terms: ["approx", "linearize"] },
    "p274-3": { goal: "配出 3 个点的最佳积分权重（Simpson），并测试它最高对几次多项式全准", terms: ["algdeg"] },
    "p274-4": { goal: "带一阶导数项的积分公式配系数，再代入 x³ 一招反解余项常数 k", terms: ["algdeg"] },
    "p274-6": { goal: "同样要 10⁻⁵ 精度，算清梯形要切 92 份而 Simpson 只要切 3 份", terms: ["compint"] },
    "p274-9": { goal: "带奇异权重 1/√x 时，通过正交多项式挑出 2 个神仙取点拿 3 次精度", terms: ["gaussint", "algdeg"] },
    "p274-10":{ goal: "把 [0,1] 换元到 [-1,1] 套现成两点 Gauss 公式，仅算 2 个点误差不到 1%", terms: ["gaussint"] },
    "ch1-stab":{ goal: "同一个积分递推公式，为什么顺着算会炸、倒着算却稳如泰山", terms: ["stability", "sigdig"] },
    "ch4-steffensen":{ goal: "把慢吞吞的不动点迭代用三点 Δ² 加速，免求导 2 步直达 6 位精确根", terms: ["fixedpt", "steffensen"] },
    "ch5-gershgorin":{ goal: "不解特征方程，只按行画 3 个圆盘就能框住特征值并锁定实根区间", terms: ["eig", "power"] },
    "ch8-romberg":{ goal: "把粗细两版梯形积分按 (4ᵏ下−上)/(4ᵏ−1) 外推，同一批点精度飙升万倍", terms: ["romberg", "compint"] },
    "ch9-ode-euler":{ goal: "已知斜率方程 y'=f(x,y) 一步步画折线，对比 1 阶 Euler 和 2 阶改进 Euler", terms: ["ode"] }
  };

  function qs(sel, root = document) { return root.querySelector(sel); }
  function qsa(sel, root = document) { return Array.from(root.querySelectorAll(sel)); }

  function splitFiveSig(rawStr) {
    let sig = 0, started = false, cut = -1;
    for (let i = 0; i < rawStr.length; i++) {
      const ch = rawStr[i];
      if (ch >= "0" && ch <= "9") {
        if (!started && ch !== "0") started = true;
        if (started && ++sig === 5) { cut = i + 1; break; }
      }
    }
    if (cut === -1 || cut >= rawStr.length) return null;
    const m = rawStr.slice(cut).match(/^(\.?)(.)(.*)$/);
    if (!m) return null;
    return { kept: rawStr.slice(0, cut) + m[1], sixth: m[2], tail: m[3] };
  }

  class LessonEngine {
    constructor(config) {
      this.chapterId = config.chapterId;
      this.chapterTitle = config.chapterTitle;
      this.chapterSub = config.chapterSub;
      this.nextChapter = config.nextChapter || null; // { label, href }
      this.problems = config.problems; // [{ id, tabLabel, title, intro, examTip?, scenes: [...] }]
      this.currentProbIdx = 0;
      this.currentSceneIdx = 0;
      this.speed = 1.0;
      this.isPlaying = false;
      this.quizMode = false;
      this.ttsOn = false;
      this.runToken = 0;
      this.quizResolver = null;
      this.mastered = this._loadMastered();
      this._mountShell();
      this._bindEvents();
      this._loadFromHash();
    }

    _loadMastered() {
      try {
        return JSON.parse(localStorage.getItem("thu_math_mastered") || "{}");
      } catch { return {}; }
    }
    _saveMastered(probId) {
      this.mastered[`${this.chapterId}:${probId}`] = true;
      try { localStorage.setItem("thu_math_mastered", JSON.stringify(this.mastered)); } catch {}
      this._renderProbTabs();
      this._updateChapProgress();
    }
    _saveLastStudied(prob) {
      try {
        const file = (location.pathname.split("/").pop() || `${this.chapterId}.html`);
        localStorage.setItem("thu_math_last", JSON.stringify({
          chapterId: this.chapterId,
          chapterTitle: this.chapterTitle,
          file,
          probId: prob.id,
          tabLabel: prob.tabLabel
        }));
      } catch {}
    }

    _mountShell() {
      document.body.innerHTML = `
        <svg id="fxLayer"></svg>
        <div id="flyLayer"></div>
        <header class="topbar">
          <div class="top-left">
            <a class="home-link" href="index.html">← 全部章节</a>
            <div class="brand">
              <h1>${this.chapterTitle}<span class="sub">${this.chapterSub}</span></h1>
            </div>
            <span id="chapProgPill" class="chap-progress-pill mono"></span>
          </div>
          <div class="top-controls">
            <button id="glossBtn" class="ctrl-chip" title="大一小白 0 基础术语词典 (G)">小白词典</button>
            <button id="tipBtn" class="ctrl-chip" title="考场速记与防坑 (H)" style="display:none;">考场速记</button>
            <button id="quizBtn" class="ctrl-chip" title="算前暂停自测 (Q)">算前暂停自测：关</button>
            <button id="ttsBtn" class="ctrl-chip" title="语音讲解 (T)">语音讲解：关</button>
            <div class="seg-group" title="倍速 (1 / 2 / 3)">
              <button class="seg-btn" data-spd="0.7">0.7x</button>
              <button class="seg-btn active" data-spd="1">1.0x</button>
              <button class="seg-btn" data-spd="1.5">1.5x</button>
            </div>
          </div>
        </header>
        <div id="examTipPop" class="exam-tip-popover" role="dialog" aria-label="考场速记">
          <div class="exam-tip-head">
            <span>⚡ 考场 5 秒速记 & 防坑要点</span>
            <button id="examTipClose" class="exam-tip-close" title="关闭 (Esc)">×</button>
          </div>
          <div id="examTipBody" class="exam-tip-body"></div>
        </div>
        <div id="glossBackdrop" class="glossary-backdrop" role="dialog" aria-label="大一小白 0 基础术语词典">
          <div class="glossary-modal">
            <div class="glossary-head">
              <div>
                <h2>🌱 大一小白 · 0 基础术语黑话词典</h2>
                <div class="glossary-sub">只需会基础行列式、求导与定积分；点任意词条秒懂“人话 + 直觉 + 公式”</div>
              </div>
              <button id="glossClose" class="exam-tip-close" title="关闭 (Esc)">×</button>
            </div>
            <div class="glossary-search-wrap">
              <input id="glossSearch" class="glossary-search" type="search" placeholder="搜索看不懂的词（如：谱半径、顺序主子式、正交、样条、外推、代数精度）…" />
            </div>
            <div id="glossBody" class="glossary-body"></div>
          </div>
        </div>
        <nav class="prob-bar" id="probBar"></nav>
        <main class="canvas">
          <section class="narration">
            <div class="phase-tag"><span class="phase-dot"></span><span id="phaseLabel">准备</span></div>
            <p id="narrationText" class="narration-text"></p>
          </section>
          <section id="prereqBar" class="prereq-bar hidden" aria-label="大一小白前置说明"></section>
          <section class="visual-stage" id="visualStage"></section>
          <section class="calc-theatre" id="calcTheatre">
            <div class="theatre-tag" id="theatreTag">实时演算</div>
            <div id="theatreBody" class="eq-line mono"></div>
            <div id="microHint" class="micro-hint"></div>
            <button id="quizPrompt" class="quiz-prompt">先自己手算这一步，按 空格 或点击揭晓 →</button>
          </section>
        </main>
        <footer class="player-dock">
          <div id="scrubber" class="scrubber"></div>
          <div class="transport">
            <div class="transport-btns">
              <button id="prevBtn" class="t-btn" title="上一幕 (←)">⏮</button>
              <button id="playBtn" class="t-btn primary">▶ 播放动画</button>
              <button id="replayBtn" class="t-btn" title="重播本幕 (R)">↺</button>
              <button id="nextBtn" class="t-btn" title="下一幕 (→)">⏭</button>
              <button id="nextProbBtn" class="t-btn next-prob" style="display:none;">下一题 →</button>
              <a id="nextChapBtn" class="t-btn next-chap" style="display:none;" href="#"></a>
            </div>
            <div class="chapter-info">
              <strong id="sceneTitle"></strong>
              <span id="sceneIdx" class="mono"></span>
              <span class="kbd">Space 播放</span>
              <span class="kbd">R 重播</span>
              <span class="kbd">H 速记</span>
            </div>
          </div>
        </footer>
      `;
      this.fxLayer = qs("#fxLayer");
      this.flyLayer = qs("#flyLayer");
      this.probBar = qs("#probBar");
      this.chapProgPill = qs("#chapProgPill");
      this.glossBtn = qs("#glossBtn");
      this.glossBackdrop = qs("#glossBackdrop");
      this.glossSearch = qs("#glossSearch");
      this.glossBody = qs("#glossBody");
      this.prereqBar = qs("#prereqBar");
      this.tipBtn = qs("#tipBtn");
      this.examTipPop = qs("#examTipPop");
      this.examTipBody = qs("#examTipBody");
      this.phaseLabel = qs("#phaseLabel");
      this.narrationText = qs("#narrationText");
      this.visualStage = qs("#visualStage");
      this.calcTheatre = qs("#calcTheatre");
      this.theatreTag = qs("#theatreTag");
      this.theatreBody = qs("#theatreBody");
      this.microHint = qs("#microHint");
      this.quizPrompt = qs("#quizPrompt");
      this.scrubber = qs("#scrubber");
      this.playBtn = qs("#playBtn");
      this.prevBtn = qs("#prevBtn");
      this.nextBtn = qs("#nextBtn");
      this.replayBtn = qs("#replayBtn");
      this.nextProbBtn = qs("#nextProbBtn");
      this.nextChapBtn = qs("#nextChapBtn");
      this.sceneTitle = qs("#sceneTitle");
      this.sceneIdx = qs("#sceneIdx");
    }

    _updateChapProgress() {
      const done = this.problems.filter(p => this.mastered[`${this.chapterId}:${p.id}`]).length;
      this.chapProgPill.textContent = `本章已掌握 ${done} / ${this.problems.length}`;
    }

    _toggleTip(forceState) {
      const prob = this.currentProblem();
      if (!prob || !prob.examTip) return;
      const open = typeof forceState === "boolean" ? forceState : !this.examTipPop.classList.contains("show");
      this.examTipPop.classList.toggle("show", open);
      this.tipBtn.classList.toggle("active-violet", open);
    }

    _renderGlossary(query = "", focusId = "") {
      const q = (query || "").trim().toLowerCase();
      const items = BEGINNER_GLOSSARY.filter(g => {
        if (!q) return true;
        return `${g.term} ${g.cat} ${g.plain} ${g.intuition} ${g.formula}`.toLowerCase().includes(q);
      });
      if (!items.length) {
        this.glossBody.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:var(--text-muted);padding:24px;">没搜到相关词条，换个关键词试试（如：行列式、特征值、正交、样条）。</div>`;
        return;
      }
      this.glossBody.innerHTML = items.map(g => `
        <article class="gloss-card ${g.id === focusId ? "focus" : ""}" data-gid="${g.id}">
          <div class="gloss-top">
            <span class="gloss-term">${g.term}</span>
            <span class="gloss-cat">${g.cat}</span>
          </div>
          <div class="gloss-plain">${g.plain}</div>
          <div class="gloss-intuition">💡 ${g.intuition}</div>
          <div class="gloss-formula mono">${g.formula}</div>
        </article>
      `).join("");
      if (focusId) {
        requestAnimationFrame(() => {
          const target = this.glossBody.querySelector(`[data-gid="${focusId}"]`);
          if (target) target.scrollIntoView({ behavior: "smooth", block: "center" });
        });
      }
    }

    _openGlossary(focusId = "") {
      this._toggleTip(false);
      this.glossSearch.value = "";
      this._renderGlossary("", focusId);
      this.glossBackdrop.classList.add("show");
      this.glossBtn.classList.add("active-sky");
    }

    _closeGlossary() {
      this.glossBackdrop.classList.remove("show");
      this.glossBtn.classList.remove("active-sky");
    }

    _renderPrereqBar(prob) {
      const info = PROB_PREREQS[prob.id];
      if (!info) {
        this.prereqBar.classList.add("hidden");
        return;
      }
      const chips = (info.terms || [])
        .map(id => GLOSSARY_BY_ID[id])
        .filter(Boolean)
        .map(g => `<button class="term-chip" data-gid="${g.id}" title="点击看大白话解释">? ${g.term}</button>`)
        .join("");
      this.prereqBar.innerHTML = `
        <span class="prereq-badge">🌱 小白先看：</span>
        <span class="prereq-goal">${info.goal}</span>
        ${chips ? `<span class="term-chips">${chips}</span>` : ""}
      `;
      this.prereqBar.classList.remove("hidden");
      this.prereqBar.querySelectorAll(".term-chip").forEach(btn => {
        btn.onclick = () => this._openGlossary(btn.dataset.gid);
      });
    }

    _bindEvents() {
      this.playBtn.onclick = () => {
        if (this.quizResolver) { this.quizResolver(); return; }
        if (this.isPlaying) {
          this.isPlaying = false;
          this.stopRun();
          this._updatePlayBtn();
        } else {
          const scenes = this.currentProblem().scenes;
          const start = this.currentSceneIdx === scenes.length - 1 ? 0 : this.currentSceneIdx;
          this.playFrom(start, true);
        }
      };
      this.prevBtn.onclick = () => { if (this.currentSceneIdx > 0) this.playFrom(this.currentSceneIdx - 1, false); };
      this.nextBtn.onclick = () => {
        const scenes = this.currentProblem().scenes;
        if (this.currentSceneIdx < scenes.length - 1) this.playFrom(this.currentSceneIdx + 1, false);
      };
      this.replayBtn.onclick = () => this.playFrom(this.currentSceneIdx, false);
      this.nextProbBtn.onclick = () => {
        if (this.currentProbIdx < this.problems.length - 1) {
          this.selectProblem(this.currentProbIdx + 1, true);
        }
      };
      this.quizPrompt.onclick = () => { if (this.quizResolver) this.quizResolver(); };
      this.tipBtn.onclick = (e) => { e.stopPropagation(); this._toggleTip(); };
      qs("#examTipClose").onclick = () => this._toggleTip(false);
      this.glossBtn.onclick = () => {
        if (this.glossBackdrop.classList.contains("show")) this._closeGlossary();
        else this._openGlossary();
      };
      qs("#glossClose").onclick = () => this._closeGlossary();
      this.glossBackdrop.onclick = (e) => { if (e.target === this.glossBackdrop) this._closeGlossary(); };
      this.glossSearch.addEventListener("input", (e) => this._renderGlossary(e.target.value));
      document.addEventListener("click", (e) => {
        if (this.examTipPop.classList.contains("show") && !this.examTipPop.contains(e.target) && e.target !== this.tipBtn) {
          this._toggleTip(false);
        }
      });

      qs("#quizBtn").onclick = (e) => {
        this.quizMode = !this.quizMode;
        e.currentTarget.classList.toggle("active-amber", this.quizMode);
        e.currentTarget.textContent = `算前暂停自测：${this.quizMode ? "开" : "关"}`;
        if (!this.quizMode && this.quizResolver) this.quizResolver();
      };
      qs("#ttsBtn").onclick = (e) => {
        this.ttsOn = !this.ttsOn;
        e.currentTarget.classList.toggle("active-sky", this.ttsOn);
        e.currentTarget.textContent = `语音讲解：${this.ttsOn ? "开" : "关"}`;
        if (!this.ttsOn && "speechSynthesis" in window) window.speechSynthesis.cancel();
      };
      const setSpeed = (val) => {
        this.speed = val;
        qsa(".seg-btn").forEach(b => b.classList.toggle("active", parseFloat(b.dataset.spd) === val));
      };
      qsa(".seg-btn").forEach(btn => {
        btn.onclick = () => setSpeed(parseFloat(btn.dataset.spd));
      });

      document.addEventListener("keydown", (e) => {
        if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
        if (e.code === "Space") {
          e.preventDefault();
          if (this.quizResolver) this.quizResolver();
          else this.playBtn.click();
        } else if (e.code === "ArrowRight") {
          e.preventDefault();
          const scenes = this.currentProblem().scenes;
          if (this.currentSceneIdx < scenes.length - 1) this.playFrom(this.currentSceneIdx + 1, false);
        } else if (e.code === "ArrowLeft") {
          e.preventDefault();
          if (this.currentSceneIdx > 0) this.playFrom(this.currentSceneIdx - 1, false);
        } else if (e.key === "r" || e.key === "R") {
          e.preventDefault();
          this.playFrom(this.currentSceneIdx, false);
        } else if (e.key === "q" || e.key === "Q") {
          qs("#quizBtn").click();
        } else if (e.key === "t" || e.key === "T") {
          qs("#ttsBtn").click();
        } else if (e.key === "h" || e.key === "H") {
          this._toggleTip();
        } else if (e.key === "g" || e.key === "G") {
          if (this.glossBackdrop.classList.contains("show")) this._closeGlossary();
          else this._openGlossary();
        } else if (e.key === "Escape") {
          this._toggleTip(false);
          this._closeGlossary();
        } else if (e.key === "1") {
          setSpeed(0.7);
        } else if (e.key === "2") {
          setSpeed(1);
        } else if (e.key === "3") {
          setSpeed(1.5);
        } else if (e.key === "[" && this.currentProbIdx > 0) {
          this.selectProblem(this.currentProbIdx - 1, false);
        } else if (e.key === "]" && this.currentProbIdx < this.problems.length - 1) {
          this.selectProblem(this.currentProbIdx + 1, false);
        }
      });
      window.addEventListener("hashchange", () => this._loadFromHash());
    }

    _loadFromHash() {
      const hash = (location.hash || "").replace("#", "");
      let idx = 0;
      if (hash) {
        const found = this.problems.findIndex(p => p.id === hash);
        if (found >= 0) idx = found;
      }
      this.selectProblem(idx, false);
    }

    currentProblem() { return this.problems[this.currentProbIdx]; }

    _renderProbTabs() {
      this.probBar.innerHTML = "";
      this.problems.forEach((p, i) => {
        const btn = document.createElement("button");
        const isDone = !!this.mastered[`${this.chapterId}:${p.id}`];
        btn.className = "prob-tab" + (i === this.currentProbIdx ? " active" : "") + (isDone ? " mastered" : "");
        btn.innerHTML = `<span class="done-dot"></span><span>${p.tabLabel}</span>`;
        btn.onclick = () => this.selectProblem(i, false);
        this.probBar.appendChild(btn);
        if (i === this.currentProbIdx) {
          requestAnimationFrame(() => btn.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" }));
        }
      });
    }

    selectProblem(idx, autoPlay = false) {
      this.stopRun();
      this.isPlaying = false;
      this.currentProbIdx = Math.max(0, Math.min(this.problems.length - 1, idx));
      this.currentSceneIdx = 0;
      const prob = this.currentProblem();
      if (location.hash !== `#${prob.id}`) {
        history.replaceState(null, "", `#${prob.id}`);
      }
      this._saveLastStudied(prob);
      this._renderProbTabs();
      this._updateChapProgress();
      this._toggleTip(false);
      this._closeGlossary();
      this._renderPrereqBar(prob);
      if (prob.examTip) {
        this.tipBtn.style.display = "inline-flex";
        this.examTipBody.innerHTML = prob.examTip;
      } else {
        this.tipBtn.style.display = "none";
      }
      this.clearFX();
      this.visualStage.innerHTML = "";
      this.theatreBody.innerHTML = "";
      this.setHint("");
      if (prob.initStage) prob.initStage(this);
      prob.scenes[0].setup && prob.scenes[0].setup(this);
      this.phaseLabel.textContent = prob.scenes[0].phase || prob.tabLabel;
      this.narrate(prob.intro || `点击下方 <span class="c-amber">播放动画</span>，一步步看清 ${prob.title} 的完整手算流程。`);
      this.theatreTag.textContent = prob.title;
      this.theatreBody.innerHTML = prob.introEq || `<span class="math-token t-plain" style="font-size:15px;color:#94a3b8;">按 Space 或点击播放，动画实时演算每一步数值来源</span>`;
      this._renderScrubber();
      this._updatePlayBtn();
      this.nextProbBtn.style.display = "none";
      this.nextChapBtn.style.display = "none";
      if (autoPlay) this.playFrom(0, true);
    }

    _renderScrubber() {
      const scenes = this.currentProblem().scenes;
      this.scrubber.innerHTML = "";
      scenes.forEach((sc, i) => {
        const seg = document.createElement("div");
        seg.className = "scrub-seg" + (i === this.currentSceneIdx ? " active" : i < this.currentSceneIdx ? " done" : "");
        seg.title = sc.title;
        seg.onclick = () => this.playFrom(i, this.isPlaying);
        this.scrubber.appendChild(seg);
      });
      this.sceneTitle.textContent = scenes[this.currentSceneIdx].title;
      this.sceneIdx.textContent = `${this.currentSceneIdx + 1} / ${scenes.length}`;
      this.prevBtn.disabled = this.currentSceneIdx === 0;
      this.nextBtn.disabled = this.currentSceneIdx === scenes.length - 1;
    }

    _updatePlayBtn() {
      const scenes = this.currentProblem().scenes;
      this.calcTheatre.classList.toggle("is-playing", this.isPlaying);
      this.playBtn.textContent = this.isPlaying
        ? "⏸ 暂停"
        : (this.currentSceneIdx === scenes.length - 1 ? "↺ 重看本题" : "▶ 播放动画");
    }

    stopRun() {
      this.runToken++;
      this.flyLayer.innerHTML = "";
      this.quizPrompt.classList.remove("show");
      this.quizResolver = null;
      this.calcTheatre.classList.remove("is-playing");
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    }

    async playFrom(idx, continuous) {
      this.stopRun();
      const token = this.runToken;
      this.isPlaying = continuous;
      this._updatePlayBtn();
      this.nextProbBtn.style.display = "none";
      this.nextChapBtn.style.display = "none";
      const prob = this.currentProblem();
      const scenes = prob.scenes;

      for (let i = idx; i < scenes.length; i++) {
        if (token !== this.runToken) return;
        this.currentSceneIdx = i;
        const sc = scenes[i];
        this.phaseLabel.textContent = sc.phase || prob.tabLabel;
        this._renderScrubber();
        this.clearFX();
        if (sc.setup) sc.setup(this);
        try {
          await sc.run(this, token);
        } catch (e) {
          if (e === "CANCELLED") return;
          throw e;
        }
        if (i === scenes.length - 1) {
          this._saveMastered(prob.id);
          if (this.currentProbIdx < this.problems.length - 1) {
            this.nextProbBtn.style.display = "inline-flex";
          } else if (this.nextChapter) {
            this.nextChapBtn.textContent = this.nextChapter.label;
            this.nextChapBtn.href = this.nextChapter.href;
            this.nextChapBtn.style.display = "inline-flex";
          }
        }
        if (!continuous) {
          this.isPlaying = false;
          this._updatePlayBtn();
          return;
        }
      }
      this.isPlaying = false;
      this._updatePlayBtn();
    }

    /* ================= Public Helpers for Lessons ================= */
    clearFX() {
      this.fxLayer.innerHTML = "";
      qsa(".m-cell, .data-table td", this.visualStage).forEach(c => {
        c.classList.remove("hl-amber", "hl-sky", "hl-rose", "hl-emerald", "hl-violet", "dim");
      });
      qsa(".dock-slot", this.visualStage).forEach(s => s.classList.remove("pulse"));
    }

    narrate(html) {
      this.narrationText.innerHTML = html;
      if (this.ttsOn && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const d = document.createElement("div");
        d.innerHTML = html;
        const u = new SpeechSynthesisUtterance(d.textContent);
        u.lang = "zh-CN";
        u.rate = Math.min(1.45, Math.max(0.8, this.speed * 1.05));
        window.speechSynthesis.speak(u);
      }
    }

    setTheatre(tag, bodyHtml, hintHtml = "") {
      this.theatreTag.textContent = tag;
      this.theatreBody.innerHTML = bodyHtml;
      this.microHint.innerHTML = hintHtml;
    }

    setHint(html = "") { this.microHint.innerHTML = html; }

    sleep(ms, token) {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          if (token !== this.runToken) reject("CANCELLED");
          else resolve();
        }, ms / this.speed);
      });
    }

    pauseQuiz(token) {
      if (!this.quizMode) return Promise.resolve();
      return new Promise((resolve, reject) => {
        this.quizPrompt.classList.add("show");
        this.quizResolver = () => {
          this.quizPrompt.classList.remove("show");
          this.quizResolver = null;
          if (token !== this.runToken) reject("CANCELLED");
          else resolve();
        };
      });
    }

    async fly(fromEl, toEl, text, theme = "amber", token) {
      if (!fromEl || !toEl) return;
      const themes = {
        amber:   { bg: "#452c08", fg: "#fde68a", bd: "#f59e0b" },
        sky:     { bg: "#0c2d48", fg: "#bae6fd", bd: "#38bdf8" },
        rose:    { bg: "#4c1220", fg: "#fecdd3", bd: "#fb7185" },
        emerald: { bg: "#083324", fg: "#a7f3d0", bd: "#34d399" },
        violet:  { bg: "#2e1065", fg: "#ddd6fe", bd: "#a78bfa" }
      };
      const st = themes[theme] || themes.amber;
      const a = fromEl.getBoundingClientRect();
      const b = toEl.getBoundingClientRect();
      const p = document.createElement("div");
      p.className = "fly-pill mono";
      p.textContent = text;
      p.style.background = st.bg;
      p.style.color = st.fg;
      p.style.border = `1.5px solid ${st.bd}`;
      p.style.left = `${a.left + a.width / 2}px`;
      p.style.top = `${a.top + a.height / 2}px`;
      p.style.transitionDuration = `${0.46 / this.speed}s`;
      this.flyLayer.appendChild(p);
      p.getBoundingClientRect();
      p.style.left = `${b.left + b.width / 2}px`;
      p.style.top = `${b.top + b.height / 2}px`;
      await this.sleep(480, token);
      p.style.opacity = "0";
      await this.sleep(120, token);
      p.remove();
    }

    connect(elA, elB, color = "#38bdf8", curve = -22) {
      if (!elA || !elB) return null;
      const a = elA.getBoundingClientRect();
      const b = elB.getBoundingClientRect();
      const x1 = a.left + a.width / 2, y1 = a.top + a.height / 2;
      const x2 = b.left + b.width / 2, y2 = b.top + b.height / 2;
      const mx = (x1 + x2) / 2 + curve;
      const my = (y1 + y2) / 2 + curve * 0.35;
      const path = document.createElementNS(NS, "path");
      path.setAttribute("class", "fx-conn-line");
      path.setAttribute("d", `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`);
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", color);
      path.setAttribute("stroke-width", "2.1");
      path.setAttribute("stroke-dasharray", "5 4");
      path.setAttribute("opacity", "0.82");
      this.fxLayer.appendChild(path);
      return path;
    }

    drawBoxAround(elements, color = "#f59e0b") {
      if (!elements || !elements.length) return null;
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      elements.forEach(el => {
        const r = el.getBoundingClientRect();
        minX = Math.min(minX, r.left); minY = Math.min(minY, r.top);
        maxX = Math.max(maxX, r.right); maxY = Math.max(maxY, r.bottom);
      });
      const pad = 5;
      const rect = document.createElementNS(NS, "rect");
      rect.setAttribute("class", "fx-box-rect");
      rect.setAttribute("x", minX - pad);
      rect.setAttribute("y", minY - pad);
      rect.setAttribute("width", maxX - minX + pad * 2);
      rect.setAttribute("height", maxY - minY + pad * 2);
      rect.setAttribute("rx", "12");
      rect.setAttribute("fill", "none");
      rect.setAttribute("stroke", color);
      rect.setAttribute("stroke-width", "2.4");
      rect.style.filter = `drop-shadow(0 0 8px ${color}66)`;
      this.fxLayer.appendChild(rect);
      return rect;
    }

    async animateRounding(container, rawStr, finalStr, token) {
      const parts = splitFiveSig(rawStr);
      if (!parts) {
        container.innerHTML = `<span class="math-token t-emerald">${finalStr}</span>`;
        await this.sleep(360, token);
        return;
      }
      const carry = parseInt(parts.sixth, 10) >= 5;
      container.innerHTML = `
        <span class="round-scope">
          <span class="rs-kept">${parts.kept}</span><span class="rs-sixth">${parts.sixth}</span><span class="rs-tail">${parts.tail}</span>
        </span>
      `;
      this.setHint(`<span class="micro-badge">取 5 位有效数字</span> 第 6 位 ${parts.sixth}（${carry ? "≥5 进 1" : "<5 舍去"}）→ ${finalStr}`);
      await this.sleep(760, token);
      const sc = container.querySelector(".round-scope");
      if (sc) sc.classList.add("sliced");
      await this.sleep(300, token);
      container.innerHTML = `<span class="math-token t-emerald">${finalStr}</span>`;
      await this.sleep(300, token);
    }

    /* Build a clean matrix card HTML */
    matrixHTML({ id, title, data, size = "", augCol = -1 }) {
      const rows = data.length;
      const cols = data[0].length;
      const colSpec = [];
      for (let c = 0; c < cols; c++) {
        if (c === augCol) colSpec.push("10px");
        colSpec.push("auto");
      }
      let cells = "";
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (c === augCol) cells += `<div class="aug-sep"></div>`;
          const val = data[r][c];
          const cls = val === "" ? "empty" : (val === "0" ? "zero" : "");
          cells += `<div class="m-cell mono ${size} ${cls}" id="${id}-${r}-${c}">${val === "" ? "·" : val}</div>`;
        }
      }
      return `
        <div class="mat-card">
          ${title ? `<div class="mat-title">${title}</div>` : ""}
          <div class="mat-shell">
            <div class="mat-grid" style="grid-template-columns:${colSpec.join(" ")}">${cells}</div>
          </div>
        </div>
      `;
    }

    setCell(id, r, c, val, hl = "hl-emerald") {
      const el = qs(`#${id}-${r}-${c}`);
      if (!el) return null;
      el.textContent = val;
      el.classList.remove("empty", "zero", "hl-amber", "hl-sky", "hl-rose", "hl-emerald", "hl-violet");
      if (val === "0") el.classList.add("zero");
      if (hl) el.classList.add(hl);
      return el;
    }

    cell(id, r, c) { return qs(`#${id}-${r}-${c}`); }

    /* Create crisp coordinate SVG plot with smooth draw-in animations */
    createPlot({ width = 480, height = 240, xMin, xMax, yMin, yMax, title = "" }) {
      const self = this;
      const pad = { l: 38, r: 16, t: 14, b: 28 };
      const iw = width - pad.l - pad.r;
      const ih = height - pad.t - pad.b;
      const sx = x => pad.l + ((x - xMin) / (xMax - xMin)) * iw;
      const sy = y => pad.t + ih - ((y - yMin) / (yMax - yMin)) * ih;

      const card = document.createElement("div");
      card.className = "plot-card";
      if (title) {
        const t = document.createElement("div");
        t.className = "mat-title";
        t.textContent = title;
        card.appendChild(t);
      }
      const svg = document.createElementNS(NS, "svg");
      svg.setAttribute("class", "plot-svg");
      svg.setAttribute("width", width);
      svg.setAttribute("height", height);
      svg.setAttribute("viewBox", `0 0 ${width} ${height}`);

      // Grid & axes
      const gGrid = document.createElementNS(NS, "g");
      const xStep = (xMax - xMin) / 4;
      const yStep = (yMax - yMin) / 4;
      for (let i = 0; i <= 4; i++) {
        const xv = xMin + i * xStep;
        const px = sx(xv);
        const l = document.createElementNS(NS, "line");
        l.setAttribute("x1", px); l.setAttribute("x2", px);
        l.setAttribute("y1", pad.t); l.setAttribute("y2", pad.t + ih);
        l.setAttribute("stroke", "rgba(148,163,184,0.1)");
        gGrid.appendChild(l);

        const txt = document.createElementNS(NS, "text");
        txt.setAttribute("x", px); txt.setAttribute("y", height - 7);
        txt.setAttribute("fill", "#64748b"); txt.setAttribute("font-size", "10.5");
        txt.setAttribute("text-anchor", "middle");
        txt.textContent = Number(xv.toFixed(2));
        gGrid.appendChild(txt);

        const yv = yMin + i * yStep;
        const py = sy(yv);
        const hl = document.createElementNS(NS, "line");
        hl.setAttribute("x1", pad.l); hl.setAttribute("x2", pad.l + iw);
        hl.setAttribute("y1", py); hl.setAttribute("y2", py);
        hl.setAttribute("stroke", "rgba(148,163,184,0.1)");
        gGrid.appendChild(hl);

        const ytxt = document.createElementNS(NS, "text");
        ytxt.setAttribute("x", pad.l - 6); ytxt.setAttribute("y", py + 3.5);
        ytxt.setAttribute("fill", "#64748b"); ytxt.setAttribute("font-size", "10.5");
        ytxt.setAttribute("text-anchor", "end");
        ytxt.textContent = Number(yv.toFixed(2));
        gGrid.appendChild(ytxt);
      }
      if (yMin <= 0 && yMax >= 0) {
        const l = document.createElementNS(NS, "line");
        l.setAttribute("x1", pad.l); l.setAttribute("x2", pad.l + iw);
        l.setAttribute("y1", sy(0)); l.setAttribute("y2", sy(0));
        l.setAttribute("stroke", "rgba(226,232,240,0.42)"); l.setAttribute("stroke-width", "1.3");
        gGrid.appendChild(l);
      }
      if (xMin <= 0 && xMax >= 0) {
        const l = document.createElementNS(NS, "line");
        l.setAttribute("x1", sx(0)); l.setAttribute("x2", sx(0));
        l.setAttribute("y1", pad.t); l.setAttribute("y2", pad.t + ih);
        l.setAttribute("stroke", "rgba(226,232,240,0.42)"); l.setAttribute("stroke-width", "1.3");
        gGrid.appendChild(l);
      }
      svg.appendChild(gGrid);
      const gData = document.createElementNS(NS, "g");
      svg.appendChild(gData);
      card.appendChild(svg);

      function animateStroke(el, dash) {
        if (dash) return;
        requestAnimationFrame(() => {
          try {
            const len = el.getTotalLength();
            if (!len || !isFinite(len)) return;
            el.style.strokeDasharray = `${len}`;
            el.style.strokeDashoffset = `${len}`;
            el.getBoundingClientRect();
            el.style.transition = `stroke-dashoffset ${(0.52 / self.speed).toFixed(2)}s cubic-bezier(0.22, 1, 0.36, 1)`;
            el.style.strokeDashoffset = "0";
          } catch {}
        });
      }

      const api = {
        el: card, svg, g: gData, sx, sy,
        addCurve(fn, color = "#38bdf8", widthPx = 2.4, dash = "", samples = 140, x0 = xMin, x1 = xMax, animate = true) {
          let d = "";
          let penDown = false;
          for (let i = 0; i <= samples; i++) {
            const x = x0 + (i / samples) * (x1 - x0);
            const y = fn(x);
            if (!isFinite(y) || y < yMin - (yMax - yMin) * 0.5 || y > yMax + (yMax - yMin) * 0.5) {
              penDown = false; continue;
            }
            const px = sx(x).toFixed(1), py = sy(Math.max(yMin, Math.min(yMax, y))).toFixed(1);
            d += (penDown ? "L" : "M") + `${px} ${py} `;
            penDown = true;
          }
          const path = document.createElementNS(NS, "path");
          path.setAttribute("d", d);
          path.setAttribute("fill", "none");
          path.setAttribute("stroke", color);
          path.setAttribute("stroke-width", widthPx);
          path.setAttribute("stroke-linecap", "round");
          if (dash) path.setAttribute("stroke-dasharray", dash);
          gData.appendChild(path);
          if (animate) animateStroke(path, dash);
          return path;
        },
        addLine(x1, y1, x2, y2, color = "#f59e0b", widthPx = 1.8, dash = "", animate = true) {
          const l = document.createElementNS(NS, "line");
          l.setAttribute("x1", sx(x1)); l.setAttribute("y1", sy(y1));
          l.setAttribute("x2", sx(x2)); l.setAttribute("y2", sy(y2));
          l.setAttribute("stroke", color); l.setAttribute("stroke-width", widthPx);
          l.setAttribute("stroke-linecap", "round");
          if (dash) l.setAttribute("stroke-dasharray", dash);
          gData.appendChild(l);
          if (animate) animateStroke(l, dash);
          return l;
        },
        addDot(x, y, color = "#34d399", r = 4.5, label = "", dy = -9) {
          const c = document.createElementNS(NS, "circle");
          c.setAttribute("class", "plot-dot-pop");
          c.setAttribute("cx", sx(x)); c.setAttribute("cy", sy(y));
          c.setAttribute("r", r); c.setAttribute("fill", color);
          c.setAttribute("stroke", "#050810"); c.setAttribute("stroke-width", "1.5");
          gData.appendChild(c);
          if (label) {
            const t = document.createElementNS(NS, "text");
            t.setAttribute("x", sx(x)); t.setAttribute("y", sy(y) + dy);
            t.setAttribute("fill", color); t.setAttribute("font-size", "11.5");
            t.setAttribute("font-weight", "700"); t.setAttribute("text-anchor", "middle");
            t.textContent = label;
            gData.appendChild(t);
          }
          return c;
        },
        addLabel(x, y, text, color = "#e2e8f0") {
          const t = document.createElementNS(NS, "text");
          t.setAttribute("x", sx(x)); t.setAttribute("y", sy(y));
          t.setAttribute("fill", color); t.setAttribute("font-size", "11.5");
          t.setAttribute("font-weight", "600");
          t.textContent = text;
          gData.appendChild(t);
          return t;
        }
      };
      return api;
    }
  }

  global.LessonEngine = LessonEngine;
})(window);
