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

  /* Per-problem plain-Chinese 10-second onboarding for freshmen (all 45 problems) */
  const PROB_PREREQS = {
    // Ch0 线代前置
    "la-mul":  { goal: "只用初中乘加：矩阵相乘 = 左行 × 右列对应相乘再相加；转置就是把行列互换", terms: ["norm", "spd"] },
    "la-tri":  { goal: "下三角从上往下剥洋葱（前代），上三角从下往上倒推（回代），外加 2×2 逆矩阵口诀", terms: ["lu", "cond"] },
    "la-eig":  { goal: "只用大一会算的 2×2 行列式！把主对角线减 λ，令 det(A−λI)=0 就能解出特征值与谱半径", terms: ["eig"] },
    "la-orth": { goal: "高维勾股定理算长度，点积为 0 就是垂直正交，减掉投影把歪斜向量“掰直”", terms: ["orth", "hessqr"] },
    "la-spd":  { goal: "两步判对称正定：先看关于主对角线对称，再切左上角 1×1、2×2、3×3 行列式全 > 0", terms: ["spd", "minor"] },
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


  /* =====================================================================
     零跳步完整手算过程（覆盖全书第 0~8 章共 45 题，与动画幕次实时联动）
     ===================================================================== */
  const DETAILED_STEPS = {
    /* ---------- 第 0 章：大一小白线代前置 (5 题) ---------- */
    "la-mul": [
      { scene: 0, title: "算 C₁₁（A 第 1 行 × B 第 1 列）", body: "公式：<code>C₁₁ = a₁₁b₁₁ + a₁₂b₂₁</code>\n代入数字：A 第 1 行 [1, 2]，B 第 1 列 [5, 7]ᵀ\n逐项算：1×5 + 2×7 = 5 + 14 = <strong>19</strong>" },
      { scene: 0, title: "算 C₁₂（A 第 1 行 × B 第 2 列）", body: "公式：<code>C₁₂ = a₁₁b₁₂ + a₁₂b₂₂</code>\n代入数字：A 第 1 行 [1, 2]，B 第 2 列 [6, 8]ᵀ\n逐项算：1×6 + 2×8 = 6 + 16 = <strong>22</strong>" },
      { scene: 1, title: "算第 2 行 C₂₁ 与 C₂₂（填满 AB）", body: "<code>C₂₁ = 3×5 + 4×7 = 15 + 28 = 43</code>\n<code>C₂₂ = 3×6 + 4×8 = 18 + 32 = 50</code>\n最终结果：<strong>AB = [[19, 22], [43, 50]]</strong>（注意：矩阵乘法通常 AB ≠ BA）" },
      { scene: 2, title: "转置 Aᵀ（行变列、列变行）", body: "把 A = [[1, 2], [3, 4]] 沿主对角线（1, 4）翻折：\n第 1 行 [1, 2] 竖过来变成第 1 列 [1, 2]ᵀ；第 2 行 [3, 4] 变成第 2 列 [3, 4]ᵀ。\n结果：<strong>Aᵀ = [[1, 3], [2, 4]]</strong>（若 Aᵀ = A，则称 A 为对称阵）" }
    ],
    "la-tri": [
      { scene: 0, title: "下三角 Ly = b：从上往下“前代”", body: "方程组：<code>1·y₁ = 2</code>；<code>2y₁ + 1·y₂ = 7</code>；<code>−y₁ + 3y₂ + 1·y₃ = 10</code>\n① 第 1 式直接得：<strong>y₁ = 2</strong>\n② 代入第 2 式：y₂ = 7 − 2×2 = <strong>3</strong>\n③ 代入第 3 式：y₃ = 10 − (−1)×2 − 3×3 = 10 + 2 − 9 = <strong>3</strong>" },
      { scene: 1, title: "上三角 Ux = y：从下往上“回代”", body: "方程组：<code>2x₁ + x₂ − x₃ = 2</code>；<code>3x₂ + x₃ = 3</code>；<code>3x₃ = 3</code>\n① 最底行先算：x₃ = 3 / 3 = <strong>1</strong>\n② 代入第 2 行：3x₂ + 1 = 3 ⇒ x₂ = <strong>2/3</strong>\n③ 代入第 1 行：2x₁ + 2/3 − 1 = 2 ⇒ 2x₁ = 7/3 ⇒ <strong>x₁ = 7/6</strong>" },
      { scene: 2, title: "2×2 逆矩阵秒算口诀", body: "公式：<code>[[a,b],[c,d]]⁻¹ = [1/(ad−bc)] · [[d, −b], [−c, a]]</code>\n以 A = [[4, 3], [3, 2]] 为例：\n① 算行列式：<code>det(A) = 4×2 − 3×3 = 8 − 9 = −1</code>\n② 主对角互换得 (2, 4)，副对角变号得 (−3, −3)，整体除以 −1：\n结果：<strong>A⁻¹ = [[−2, 3], [3, −4]]</strong>（验算 A·A⁻¹ = I ✓）" }
    ],
    "la-eig": [
      { scene: 0, title: "列特征方程 det(A − λI) = 0", body: "给定 A = [[4, 1], [2, 3]]，把主对角线各减 λ：\n<code>det [[4−λ, 1], [2, 3−λ]] = (4−λ)(3−λ) − 1×2 = 0</code>\n展开合并：<code>λ² − 7λ + 12 − 2 = λ² − 7λ + 10 = 0</code>" },
      { scene: 1, title: "解一元二次方程得全部特征值", body: "十字相乘因式分解：<code>(λ − 5)(λ − 2) = 0</code>\n解得两个特征值：<strong>λ₁ = 5，λ₂ = 2</strong>\n自检口诀：迹 tr(A) = 4+3 = 7 = λ₁+λ₂；行列式 det(A) = 12−2 = 10 = λ₁λ₂ ✓" },
      { scene: 2, title: "算谱半径 ρ(A) 并验证特征向量", body: "① 谱半径 = 最大绝对值特征值：<strong>ρ(A) = max(|5|, |2|) = 5</strong>\n② 求 λ₁ = 5 对应的特征向量：解 (A − 5I)x = 0 ⇒ −x₁ + x₂ = 0 ⇒ 取 <strong>x = [1, 1]ᵀ</strong>\n③ 代回验算：<code>A x = [4+1, 2+3]ᵀ = [5, 5]ᵀ = 5 x</code> ✓" }
    ],
    "la-orth": [
      { scene: 0, title: "算向量长度 ‖a‖₂ 并做单位化", body: "给定 a₁ = [3, 4]ᵀ，高维勾股定理算 2-范数：\n<code>‖a₁‖₂ = √(3² + 4²) = √(9 + 16) = √25 = 5</code>\n每个分量除以长度 5 得单位向量：<strong>q₁ = [3/5, 4/5]ᵀ = [0.6, 0.8]ᵀ</strong>（此时 ‖q₁‖₂ = 1）" },
      { scene: 1, title: "算投影并减去影子（正交化“掰直”）", body: "给定新向量 a₂ = [1, 2]ᵀ，它与 q₁ 不垂直。\n① 算它在 q₁ 方向的投影系数（点积）：<code>r₁₂ = q₁ᵀ a₂ = 0.6×1 + 0.8×2 = 2.2</code>\n② 减去投影向量：<code>u₂ = a₂ − r₁₂ q₁ = [1, 2]ᵀ − 2.2×[0.6, 0.8]ᵀ = [−0.32, 0.24]ᵀ</code>\n③ 验算垂直：<code>q₁ᵀ u₂ = 0.6×(−0.32) + 0.8×0.24 = −0.192 + 0.192 = 0</code> ✓\n④ 单位化：<code>‖u₂‖₂ = √(0.32²+0.24²) = 0.4 ⇒ </code><strong>q₂ = [−0.8, 0.6]ᵀ</strong>" }
    ],
    "la-spd": [
      { scene: 0, title: "第一步：肉眼检查对称性（Aᵀ = A）", body: "检查 A = [[2, −1, 0], [−1, 2, −1], [0, −1, 2]]：\n<code>a₁₂ = a₂₁ = −1</code>，<code>a₁₃ = a₃₁ = 0</code>，<code>a₂₃ = a₃₂ = −1</code>\n关于主对角线完全镜像相等 ⇒ <strong>A 是实对称矩阵 ✓</strong>（若不对称，直接不是对称正定！）" },
      { scene: 1, title: "第二步：切左上角算顺序主子式 Δ₁, Δ₂, Δ₃", body: "① 1×1 左上角：<code>Δ₁ = |2| = 2 > 0</code> ✓\n② 2×2 左上角：<code>Δ₂ = 2×2 − (−1)×(−1) = 4 − 1 = 3 > 0</code> ✓\n③ 3×3 整个矩阵：按第 1 行展开 <code>Δ₃ = 2×(2×2 − 1) − (−1)×(−1×2 − 0) = 6 − 2 = 4 > 0</code> ✓\n结论：全部顺序主子式严格大于 0 ⇒ <strong>A 对称正定</strong>（可做 Cholesky 分解，且 GS/CG 必收敛）！" }
    ],

    /* ---------- 第 1 章：线性方程组直接法 (7 题) ---------- */
    "p37-13": [
      { scene: 0, title: "求列和范数 ‖A‖₁（每列绝对值相加取最大）", body: "A = [[1, 0, −1], [0, 3, 0], [−1, 0, 1]]\n• 第 1 列和：|1| + |0| + |−1| = 2\n• 第 2 列和：|0| + |3| + |0| = <strong>3</strong>\n• 第 3 列和：|−1| + |0| + |1| = 2\n取最大值：<strong>‖A‖₁ = max(2, 3, 2) = 3</strong>" },
      { scene: 1, title: "求行和范数 ‖A‖∞（每行绝对值相加取最大）", body: "因 A 对称，每行和等于对应列和：\n• 第 1 行和 = 2，第 2 行和 = <strong>3</strong>，第 3 行和 = 2\n取最大值：<strong>‖A‖∞ = 3</strong>" },
      { scene: 2, title: "按第 2 行展开算特征值", body: "<code>det(A − λI) = det[[1−λ, 0, −1], [0, 3−λ, 0], [−1, 0, 1−λ]]</code>\n按含两个 0 的第 2 行展开：\n<code>= (3−λ)[(1−λ)² − (−1)(−1)] = (3−λ)(λ² − 2λ) = −λ(λ−2)(λ−3) = 0</code>\n解得 3 个特征值：<strong>λ₁ = 3, λ₂ = 2, λ₃ = 0</strong>" },
      { scene: 3, title: "锁定谱半径 ρ(A) 与 2-范数 ‖A‖₂", body: "① 谱半径：<strong>ρ(A) = max(|3|, |2|, |0|) = 3</strong>\n② 因 A 为实对称阵（AᵀA = A²），直接套对称阵秒杀公式：\n<strong>‖A‖₂ = √ρ(AᵀA) = ρ(A) = 3</strong>（非对称阵切记必须先算 AᵀA！）" }
    ],
    "p37-19": [
      { scene: 0, title: "验对称性 + 算一阶顺序主子式 Δ₁", body: "A = [[1, a, a], [a, 1, a], [a, a, 1]]，显然 Aᵀ = A（对称 ✓）。\n一阶顺序主子式：<code>Δ₁ = 1 > 0</code>（恒成立）。" },
      { scene: 1, title: "算二阶顺序主子式 Δ₂ > 0", body: "左上角 2×2 子阵为 [[1, a], [a, 1]]：\n<code>Δ₂ = 1×1 − a×a = 1 − a² > 0</code>\n解二次不等式得：<strong>−1 < a < 1</strong>" },
      { scene: 2, title: "算三阶顺序主子式 Δ₃ > 0", body: "把 3 列全加到第 1 列提公因式 (1+2a)，再用行消元化成上三角：\n<code>Δ₃ = (1 + 2a)(1 − a)² > 0</code>\n因 Δ₂ 已要求 a ≠ 1，故 (1−a)² > 0，只需 <code>1 + 2a > 0</code> ⇒ <strong>a > −1/2</strong>" },
      { scene: 3, title: "取交集并核验端点", body: "取 Δ₁, Δ₂, Δ₃ 公共交集：<code>(−1, 1) ∩ (−1/2, +∞)</code> = <strong>−1/2 < a < 1</strong>。\n端点核验：a = −1/2 或 a = 1 时 Δ₃ = 0（只是半正定，非正定），故严格开区间！" }
    ],
    "p62-2": [
      { scene: 0, title: "第 1 列选主元（最大绝对值 7.2900）并交换行", body: "第 1 列元素为 1.1348、3.8326、1.1651、<strong>7.2900</strong>（绝对值最大在第 4 行）。\n把第 4 行与第 1 行整体互换（包含右端常数 b！），避免小主元放大舍入误差。" },
      { scene: 1, title: "算乘子 l₂₁ = 3.8326 / 7.2900 ≈ 0.52573 并更新第 2 行", body: "新第 2 行 = 原第 2 行 − 0.52573 × 第 1 行：\n• a₂₂ = 1.1651 − 0.52573×2.1000 = <strong>0.061067</strong>\n• a₂₃ = −0.1179 − 0.52573×0.9000 = <strong>−0.59106</strong>\n• b₂ = −3.7106 − 0.52573×4.5000 = <strong>−6.0764</strong>（全程保留 5 位有效数字）" },
      { scene: 2, title: "算乘子 l₃₁, l₄₁ 并消去第 1 列其余元素", body: "<code>l₃₁ = 1.1651 / 7.2900 = 0.15982</code>，<code>l₄₁ = 1.1348 / 7.2900 = 0.15567</code>\n按同样“当前行 − lᵢ₁×第1行”逐列更新，第 1 列主元下方全部变 0！" },
      { scene: 3, title: "第 2、3 列继续选列主元，化为上三角阵 U", body: "第 2 列余下元素中挑绝对值最大者换到第 2 行，算乘子消去下方；第 3 列同理。\n最终得到完整 4×4 上三角增广矩阵 [U | b̃]。" },
      { scene: 4, title: "从底向上回代求 x₄, x₃, x₂, x₁", body: "从第 4 行往上逐个解出：\n<strong>x₄ ≈ 0.99998，x₃ ≈ 1.0000，x₂ ≈ 1.0000，x₁ ≈ 1.0000</strong>（精确解全为 1，5 位有效数字下精度极高 ✓）" }
    ],
    "p62-3": [
      { scene: 0, title: "Doolittle 第 1 轮：抄 U 第 1 行，除 u₁₁ 得 L 第 1 列", body: "规定 L 对角线全为 1。\n① <code>u₁ⱼ = a₁ⱼ</code> ⇒ U 第 1 行 = <strong>[2, 1, −1, 2]</strong>\n② <code>lᵢ₁ = aᵢ₁ / u₁₁</code>（除以 2）：L 第 1 列 = <strong>[1, 2, 1, −2]ᵀ</strong>" },
      { scene: 1, title: "第 2 轮：减掉 1 个乘积项求 U 第 2 行与 L 第 2 列", body: "① U 第 2 行：<code>u₂ⱼ = a₂ⱼ − l₂₁ u₁ⱼ</code>\n   <code>u₂₂ = 5 − 2×1 = 3</code>，<code>u₂₃ = −3 − 2×(−1) = −1</code>，<code>u₂₄ = 6 − 2×2 = 2</code>\n② L 第 2 列：<code>lᵢ₂ = (aᵢ₂ − lᵢ₁ u₁₂) / u₂₂</code>（除以 3）\n   <code>l₃₂ = (−2 − 1×1)/3 = −1</code>，<code>l₄₂ = (1 − (−2)×1)/3 = 1</code>" },
      { scene: 2, title: "第 3、4 轮：继续“原值 − 前面行×列点积”填满 L, U", body: "• 第 3 行 U：<code>u₃₃ = 5 − (1×(−1) + (−1)×(−1)) = 5</code>，<code>u₃₄ = −2 − (1×2 + (−1)×2) = −2</code>\n• L 第 3 列：<code>l₄₃ = (2 − ((−2)×(−1) + 1×(−1)))/5 = 1/5</code>（按原题数带入即得精确分数）\n• 第 4 行 U：<code>u₄₄ = a₄₄ − ∑ l₄ₖ uₖ₄</code>" },
      { scene: 3, title: "前代解 Ly = b（从上往下）", body: "用已算出的下三角 L 解 <code>Ly = b</code>：\n逐行代入已求出的 y₁, y₂, y₃ 即可一步算出 y = <strong>[5, −1, 8, −4]ᵀ</strong>（以题面右端项为准）" },
      { scene: 4, title: "回代解 Ux = y（从下往上）得最终解", body: "从最底行 u₄₄ x₄ = y₄ 倒推回第 1 行，解得：\n<strong>x = [1, 2, −1, 1]ᵀ</strong>（可代回 Ax = b 一秒验算 ✓）" }
    ],
    "p63-6": [
      { scene: 0, title: "Cholesky 第 1 列：左上角开根号，其余除以 l₁₁", body: "A = [[4, 2, −2], [2, 10, 2], [−2, 2, 5]]（对称正定 ✓）。\n① 对角元：<code>l₁₁ = √a₁₁ = √4 = 2</code>\n② 同列下方：<code>l₂₁ = 2 / 2 = 1</code>，<code>l₃₁ = −2 / 2 = −1</code>" },
      { scene: 1, title: "Cholesky 第 2、3 列：减左侧平方和再开根号", body: "• 第 2 列对角：<code>l₂₂ = √(a₂₂ − l₂₁²) = √(10 − 1²) = √9 = 3</code>\n• 第 2 列下方：<code>l₃₂ = (a₃₂ − l₃₁ l₂₁) / l₂₂ = (2 − (−1)×1) / 3 = 1</code>\n• 第 3 列对角：<code>l₃₃ = √(a₃₃ − l₃₁² − l₃₂²) = √(5 − 1 − 1) = √3</code>（若 a₃₃=6 则 l₃₃=2，以画面题面为准）" },
      { scene: 2, title: "前代解 Ly = b（从上往下）", body: "利用下三角矩阵 L 逐行前代：\n先算 <code>y₁ = b₁ / l₁₁</code>，再算 <code>y₂ = (b₂ − l₂₁y₁) / l₂₂</code>，最后算 <code>y₃ = (b₃ − l₃₁y₁ − l₃₂y₂) / l₃₃</code>。" },
      { scene: 3, title: "回代解 Lᵀx = y（注意是 L 的转置！）", body: "把 L 翻折成上三角 Lᵀ，从最底行 <code>l₃₃ x₃ = y₃</code> 往上回代，依次求出 x₃, x₂, x₁ 完工！" }
    ],
    "p63-10": [
      { scene: 0, title: "“追”步骤 1：递推对角元 uᵢ 与下乘子 lᵢ", body: "三对角阵：主对角 bᵢ = 4，上对角 cᵢ = 1，下对角 aᵢ = 1。\n初值：<code>u₁ = b₁ = 4</code>。\n递推（i = 2…7）：<code>lᵢ = aᵢ / uᵢ₋₁</code>，<code>uᵢ = bᵢ − lᵢ cᵢ₋₁</code>。\n前几项：l₂ = 1/4, u₂ = 15/4；l₃ = 4/15, u₃ = 56/15……" },
      { scene: 1, title: "“追”步骤 2：前代求 y₁ … y₇", body: "公式：<code>y₁ = f₁</code>，<code>yᵢ = fᵢ − lᵢ yᵢ₋₁</code>（i = 2…7）。\n只需把右端项依次减去“左邻 × 乘子”，计算量仅 O(n)！" },
      { scene: 2, title: "“赶”步骤 3：从右向左回代求 x₇ … x₁", body: "末项：<code>x₇ = y₇ / u₇</code>。\n倒推（i = 6…1）：<code>xᵢ = (yᵢ − cᵢ xᵢ₊₁) / uᵢ</code>。\n一步步从右赶回左边，解出全部 7 个未知数（全部精确对称 ✓）！" }
    ],
    "p64-11": [
      { scene: 0, title: "求 A⁻¹ 与无穷条件数 Cond(A)∞", body: "① 先求 ‖A‖∞（最大行绝对值和）。\n② 用 2×2 逆矩阵口诀求 A⁻¹，再算 ‖A⁻¹‖∞（A⁻¹ 最大行绝对值和）。\n③ 相乘得条件数：<strong>Cond(A)∞ = ‖A‖∞ · ‖A⁻¹‖∞</strong>（越大说明方程组越病态！）。" },
      { scene: 1, title: "对称正定阵 B 的 2-条件数秒算公式", body: "对称正定阵无需算 B⁻¹！直接求 B 的特征值 λₘₐₓ 与 λₘᵢₙ：\n<strong>Cond(B)₂ = λₘₐₓ(B) / λₘᵢₙ(B)</strong>。\n只需解一次 2×2 特征方程 det(B − λI) = 0 即可一秒出答案！" }
    ],

    /* ---------- 第 2 章：线性方程组迭代法 (6 题) ---------- */
    "p89-2": [
      { scene: 0, title: "移项写出 Jacobi 与 Gauss-Seidel 迭代公式", body: "把每个方程主对角元留左边，其余移到右边并除以对角元：\n• <strong>Jacobi</strong>：右边全用旧值 <code>xᵢ⁽ᵏ⁾</code>（同轮互不干扰）。\n• <strong>Gauss-Seidel</strong>：右边只要遇到已经算出的分量（如 x₁⁽ᵏ⁺¹⁾），立刻用最新值！" },
      { scene: 1, title: "第 1 步手算对比（从 x⁽⁰⁾ = [0, 0, 0]ᵀ 出发）", body: "• Jacobi：三行全代入 (0, 0, 0) 算出 x⁽¹⁾。\n• GS：第 1 行算出 x₁⁽¹⁾ 后，第 2 行立刻把 x₁⁽¹⁾ 代进去算 x₂⁽¹⁾；第 3 行立刻把 x₁⁽¹⁾, x₂⁽¹⁾ 都代进去算 x₃⁽¹⁾！" },
      { scene: 2, title: "推进至 k = 5 对比收敛速度", body: "重复迭代至第 5 步，对比 ‖x⁽ᵏ⁾ − x*‖∞：\n因为 GS 每次都及时用上最新信息，在同样步数下误差远小于 Jacobi！" }
    ],
    "p90-3": [
      { scene: 0, title: "写 Jacobi 迭代阵 B_J 并算谱半径 ρ(B_J)", body: "把 A 拆成 D − L − U，得 <code>B_J = D⁻¹(L + U)</code>。\n令 <code>det(B_J − λI) = 0</code> 解出特征值，算出最大绝对值 <strong>ρ(B_J) ≥ 1</strong> ⇒ <strong>Jacobi 发散</strong>！" },
      { scene: 1, title: "算 Gauss-Seidel 迭代阵 B_G 与谱半径 ρ(B_G)", body: "<code>B_G = (D − L)⁻¹ U</code>（或直接解 <code>det(λ(D−L) − U) = 0</code> 省去求逆！）。\n算得 <strong>ρ(B_G) ≥ 1</strong> ⇒ <strong>Gauss-Seidel 同样发散</strong>！（考场记住：直接用 det(λ(D−L)−U)=0 极快！）" }
    ],
    "p90-4": [
      { scene: 0, title: "求 2×2 含参矩阵的 ρ(B_J) 与 ρ(B_G)", body: "① 对 2×2 阵 A = [[1, a], [a, 1]]，<code>B_J = [[0, −a], [−a, 0]]</code> ⇒ 特征值 ±a ⇒ <strong>ρ(B_J) = |a|</strong>。\n② <code>B_G = [[0, −a], [0, a²]]</code> ⇒ 特征值 0 与 a² ⇒ <strong>ρ(B_G) = a²</strong>。\n收敛充要条件：ρ < 1 ⇔ <strong>|a| < 1</strong>。" },
      { scene: 1, title: "计算渐近收敛速度比 R(B_J) : R(B_G)", body: "渐近收敛速度定义：<code>R(B) = −ln ρ(B)</code>。\n• <code>R(B_J) = −ln|a|</code>\n• <code>R(B_G) = −ln(a²) = −2 ln|a| = 2 R(B_J)</code>\n结论：<strong>R(B_J) : R(B_G) = 1 : 2</strong>（GS 比 Jacobi 快整整一倍！）" }
    ],
    "p90-6": [
      { scene: 0, title: "求 3×3 三对角阵的 B_J 特征值与收敛范围", body: "<code>B_J = [[0, −a, 0], [−a, 0, −a], [0, −a, 0]]</code>。\n展开 <code>det(B_J − λI) = −λ(λ² − 2a²) = 0</code> ⇒ 特征值 <code>0, ±√2 a</code>。\n故 <strong>ρ(B_J) = √2|a| < 1 ⇔ |a| < √2/2</strong>。" },
      { scene: 1, title: "求 B_G 特征值（免求逆绝招）", body: "用 <code>det(λ(D−L) − U) = 0</code> 展开得 <code>λ²(λ − 2a²) = 0</code>。\n特征值为 <code>0, 0, 2a²</code> ⇒ <strong>ρ(B_G) = 2a² = [ρ(B_J)]²</strong>！\n收敛范围同样是 <strong>|a| < √2/2</strong>，且 GS 速度正好是 Jacobi 的 2 倍！" }
    ],
    "p90-8": [
      { scene: 0, title: "验对称正定 + 求 Jacobi 谱半径 ρ(B_J)", body: "先验 A 对称正定且为相容次序三对角阵。\n由 B_J 特征方程求得 <strong>ρ(B_J)</strong>（例如 1/2 或 √2/2，以题面矩阵为准）。" },
      { scene: 1, title: "套 Young 定理求最优松弛因子 ω_b 与最优谱半径", body: "必背黄金公式：\n① 最优松弛因子：<code>ω_b = 2 / [1 + √(1 − ρ(B_J)²)]</code>\n② 最优谱半径：<code>ρ(B_{ω_b}) = ω_b − 1</code>\n③ 渐近收敛率：<code>R = −ln(ω_b − 1)</code>（远大于 GS 与 Jacobi！）" },
      { scene: 2, title: "用最优 ω_b 手算前 3 步 SOR 迭代", body: "SOR 公式 = <code>(1 − ω_b)·旧值 + ω_b·(GS 新值)</code>。\n每算出一个分量就立刻代给下一行，仅 3 步即迅速逼近真解！" }
    ],
    "p91-12": [
      { scene: 0, title: "验对称正定 + 初始化 r⁽⁰⁾, p⁽⁰⁾, Ap⁽⁰⁾", body: "先验 A 对称正定 ✓。取初值 <code>x⁽⁰⁾ = [0, 0]ᵀ</code>：\n① 初始残差：<code>r⁽⁰⁾ = b − Ax⁽⁰⁾ = b</code>\n② 初始搜索方向：<code>p⁽⁰⁾ = r⁽⁰⁾</code>\n③ 算矩阵向量积 <code>Ap⁽⁰⁾</code>（每轮最核心乘法）。" },
      { scene: 1, title: "第 1 步：算步长 α₀ → 更新 x⁽¹⁾ 与新残差 r⁽¹⁾", body: "① 步长公式：<code>α₀ = (r⁽⁰⁾ᵀ r⁽⁰⁾) / (p⁽⁰⁾ᵀ A p⁽⁰⁾)</code>\n② 更新解：<code>x⁽¹⁾ = x⁽⁰⁾ + α₀ p⁽⁰⁾</code>\n③ 更新残差：<code>r⁽¹⁾ = r⁽⁰⁾ − α₀ A p⁽⁰⁾</code>（自检：r⁽¹⁾ 必与 r⁽⁰⁾ 垂直正交！）" },
      { scene: 2, title: "算组合系数 β₀，构造 A-共轭方向 p⁽¹⁾", body: "① 系数：<code>β₀ = (r⁽¹⁾ᵀ r⁽¹⁾) / (r⁽⁰⁾ᵀ r⁽⁰⁾)</code>\n② 新方向：<code>p⁽¹⁾ = r⁽¹⁾ + β₀ p⁽⁰⁾</code>\n（自检：<code>p⁽¹⁾ᵀ A p⁽⁰⁾ = 0</code>，这就是“A-共轭”！）" },
      { scene: 3, title: "第 2 步：算 α₁ → 直达精确解 x* = [1, −2]ᵀ！", body: "① 算 <code>Ap⁽¹⁾</code> 与 <code>α₁ = (r⁽¹⁾ᵀ r⁽¹⁾) / (p⁽¹⁾ᵀ A p⁽¹⁾)</code>\n② <code>x⁽²⁾ = x⁽¹⁾ + α₁ p⁽¹⁾ = [1, −2]ᵀ</code>\n③ 算 <code>r⁽²⁾ = r⁽¹⁾ − α₁ Ap⁽¹⁾ = [0, 0]ᵀ</code> ⇒ <strong>2 维空间最多 2 步必达精确解！</strong>" }
    ],

    /* ---------- 第 3 章：非线性方程求根 (5 题) ---------- */
    "p115-4": [
      { scene: 0, title: "用介值定理锁定 f(x) = 3x² − eˣ 的 3 个实根区间", body: "逐点代入算符号：\n• f(−1) = 3 − e⁻¹ > 0，f(0) = −1 < 0 ⇒ <strong>x₁* ∈ (−1, 0)</strong>\n• f(0) = −1 < 0，f(1) = 3 − e > 0 ⇒ <strong>x₂* ∈ (0, 1)</strong>\n• f(3) = 27 − e³ > 0，f(4) = 48 − e⁴ < 0 ⇒ <strong>x₃* ∈ (3, 4)</strong>" },
      { scene: 1, title: "针对 3 个根分别构造压缩格式（|φ'(x)| < 1）", body: "• 负根 x₁*：<code>φ₁(x) = −√(eˣ/3)</code>（验证 |φ₁'| < 1 ✓）\n• 小正根 x₂*：<code>φ₂(x) = +√(eˣ/3)</code>（验证 |φ₂'| < 1 ✓）\n• 大正根 x₃*：直接开方会发散！改取对数 <code>φ₃(x) = ln(3x²)</code>（验证 |φ₃'(x)| = |2/x| ≤ 2/3 < 1 ✓）" },
      { scene: 2, title: "迭代计算并用后验误差界停机", body: "后验误差估计：<code>|xₖ − x*| ≤ [L / (1 − L)] · |xₖ − xₖ₋₁|</code>。\n当右端小于题目要求精度 ε 时即可放心停机！" }
    ],
    "p115-6": [
      { scene: 0, title: "求导验证全局压缩映射（L = 2/3 < 1）", body: "迭代函数 <code>φ(x) = 4 + (2/3)cos x</code>。\n求导：<code>φ'(x) = −(2/3)sin x</code>。\n对一切实数 x 都有：<strong>|φ'(x)| = (2/3)|sin x| ≤ 2/3 < 1</strong>！\n结论：全局压缩（压缩常数 L = 2/3），任选初值 x₀ 均唯一收敛！" },
      { scene: 1, title: "从 x₀ = 4 开始手算前 4 步并套误差界", body: "• x₁ = 4 + (2/3)cos 4 ≈ 3.5642\n• x₂ = 4 + (2/3)cos(3.5642) ≈ 3.3921\n• x₃ ≈ 3.3547，x₄ ≈ 3.3479\n后验误差界：<code>|xₖ − x*| ≤ [(2/3)/(1 − 2/3)]|xₖ − xₖ₋₁| = 2|xₖ − xₖ₋₁|</code>。" }
    ],
    "p115-8": [
      { scene: 0, title: "避开 f'(10) = 0 陷阱，选安全初值 x₀ = 5", body: "先算 f'(x) = 0 的驻点，发现 x = 10 处切线水平（分母为 0 会直接除以 0 爆炸！）。\n检查 f(5) 与 f''(5) 同号（满足 Fourier 收敛条件），故安全选 <strong>x₀ = 5</strong>。" },
      { scene: 1, title: "套 Newton 切线公式：2 步直达 10⁻⁶ 精度", body: "公式：<code>xₖ₊₁ = xₖ − f(xₖ) / f'(xₖ)</code>。\n每一步有效数字大约翻倍（二阶收敛）：算出 x₁ 后，再算一步 x₂ 即可满足 <code>|x₂ − x₁| < 10⁻⁶</code>！" }
    ],
    "p115-9": [
      { scene: 0, title: "第 1 条割线：连接 (x₀, f₀) 与 (x₁, f₁) 求 x₂", body: "割线法用差商代替导数，免求导：\n公式：<code>x₂ = x₁ − f(x₁) · (x₁ − x₀) / [f(x₁) − f(x₀)]</code>\n代入 (5, 69) 与 (6, −5)：\n<code>x₂ = 6 − (−5)×(6 − 5) / (−5 − 69) = 6 − 5/74 ≈ 5.932432</code>" },
      { scene: 1, title: "第 2 条割线：用 x₁ 与 x₂ 求 x₃ 达标", body: "算出 f(x₂)，再代入同一公式连接 x₁ 与 x₂：\n<code>x₃ = x₂ − f(x₂) · (x₂ − x₁) / [f(x₂) − f(x₁)]</code>\n超线性收敛（阶数 ≈ 1.618），很快达到目标精度！" }
    ],
    "p116-11": [
      { scene: 0, title: "识别重根重数 m = 2，写出两套 Newton 公式", body: "对 f(x) = (x−1)²(…)：验证 <code>f(1) = 0, f'(1) = 0, f''(1) ≠ 0</code> ⇒ <strong>重数 m = 2</strong>。\n• 普通 Newton：<code>xₖ₊₁ = xₖ − f(xₖ)/f'(xₖ)</code>（退化为线性收敛，每步误差只减半！）\n• 修正 Newton：<code>xₖ₊₁ = xₖ − 2·f(xₖ)/f'(xₖ)</code>（前面乘重数 m = 2，立刻恢复二阶收敛！）" },
      { scene: 1, title: "前 3 步速度碾压对比", body: "从同一初值出发算 3 步：\n普通 Newton 误差每次只缩 1/2，3 步还差很远；修正 Newton 每步有效数字翻倍，3 步直接精准命中重根 x* = 1！" }
    ],

    /* ---------- 第 4 章：特征值与矩阵正交分解 (4 题) ---------- */
    "p148-3": [
      { scene: 0, title: "Householder 一步反射：构造 u 与反射阵 P", body: "目标把 b = [1, 1, 1, 1]ᵀ 反射成 2e₁ = [2, 0, 0, 0]ᵀ（因 ‖b‖₂ = √4 = 2）。\n① 取 <code>u = b − 2e₁ = [−1, 1, 1, 1]ᵀ</code>（注意：若要防相近数相减也可用 +2e₁，本题按题面指定 2e₁）。\n② 算 <code>uᵀu = (−1)²+1²+1²+1² = 4</code>。\n③ 代入 <code>P = I − (2/uᵀu) uuᵀ = I − (1/2) uuᵀ</code>，直接拼出 4×4 对称正交阵 P，验算 <strong>Pb = 2e₁</strong> ✓！" },
      { scene: 1, title: "Givens 逐分量消零：G₁₂ → G₁₃ → G₁₄", body: "每次只旋转第 1 行和第 k 行，把第 k 个分量打成 0：\n• G₁₂ 消第 2 分量：r = √(1²+1²) = √2，c = s = 1/√2 ⇒ [√2, 0, 1, 1]ᵀ\n• G₁₃ 消第 3 分量：r = √(2+1) = √3，c = √(2/3), s = 1/√3 ⇒ [√3, 0, 0, 1]ᵀ\n• G₁₄ 消第 4 分量：r = √(3+1) = 2，c = √3/2, s = 1/2 ⇒ <strong>[2, 0, 0, 0]ᵀ</strong>" },
      { scene: 2, title: "合成总正交旋转阵 J = G₁₄ G₁₃ G₁₂", body: "把三次平面旋转从右往左连乘 <code>J = G₁₄ G₁₃ G₁₂</code>，满足 <code>JᵀJ = I</code> 且 <strong>Jb = 2e₁</strong>！" }
    ],
    "p149-5": [
      { scene: 0, title: "构造 Givens 阵 G（作用第 2, 3 行），左乘得 GA", body: "目标把第 1 列底部的 a₃₁ 消成 0（同时不能破坏第 1 行！），所以必须旋转<strong>第 2、3 行</strong>。\n算 <code>r = √(a₂₁² + a₃₁²)</code>，<code>c = a₂₁/r</code>，<code>s = a₃₁/r</code>，左乘 G 把 a₃₁ 消为 0，得中间矩阵 GA。" },
      { scene: 1, title: "右乘 Gᵀ 保相似：得上 Hessenberg 矩阵 H = GAGᵀ", body: "只左乘会改变特征值！必须再<strong>右乘 Gᵀ</strong>（即对 GA 的第 2、3 列做同样旋转）。\n关键检查：右乘只改第 2、3 列，第 1 列刚造好的 0 纹丝不动！\n最终得上 Hessenberg 阵 H，且 <strong>H 与 A 特征值完全相同</strong> ✓！" }
    ],
    "p149-6": [
      { scene: 0, title: "第 1 列：直接归一化求 r₁₁ 与 q₁", body: "取 A 第 1 列 a₁：\n① 算长度 <code>r₁₁ = ‖a₁‖₂</code>\n② 单位化：<code>q₁ = a₁ / r₁₁</code>（填入 Q 第 1 列，r₁₁ 填入 R(1,1)）" },
      { scene: 1, title: "第 2 列：减掉 q₁ 方向投影 → 归一化得 q₂", body: "取 A 第 2 列 a₂：\n① 算投影系数：<code>r₁₂ = q₁ᵀ a₂</code>（填入 R(1,2)）\n② 减投影掰直：<code>u₂ = a₂ − r₁₂ q₁</code>\n③ 算长度与单位化：<code>r₂₂ = ‖u₂‖₂</code>，<code>q₂ = u₂ / r₂₂</code>" },
      { scene: 2, title: "第 3 列：连减两个投影 → 归一化得 q₃ 完工", body: "取 A 第 3 列 a₃：\n① 算两个投影：<code>r₁₃ = q₁ᵀ a₃</code>，<code>r₂₃ = q₂ᵀ a₃</code>\n② 减投影：<code>u₃ = a₃ − r₁₃ q₁ − r₂₃ q₂</code>\n③ 单位化：<code>r₃₃ = ‖u₃‖₂</code>，<code>q₃ = u₃ / r₃₃</code>\n自检：<strong>QᵀQ = I 且 QR = A</strong> ✓！" }
    ],
    "p149-7": [
      { scene: 0, title: "幂法核心循环：先乘 A，再除以最大分量归一化", body: "选初值 u⁽⁰⁾ = [1, 1, 1]ᵀ。\n每轮只需 3 个机械动作：\n① <code>v⁽ᵏ⁾ = A u⁽ᵏ⁻¹⁾</code>\n② 挑出 v⁽ᵏ⁾ 中绝对值最大的分量记为 <strong>mₖ</strong>（这就是主特征值的近似！）\n③ 归一化：<code>u⁽ᵏ⁾ = v⁽ᵏ⁾ / mₖ</code>（防数值溢出）" },
      { scene: 1, title: "迭代至 k = 10 并用精度夹逼检验", body: "连续迭代至相邻两步 <code>|mₖ − mₖ₋₁| < ε</code>，此时 <strong>mₖ → λ₁</strong>（按模最大特征值），<strong>u⁽ᵏ⁾ → 主特征向量</strong>！" }
    ],

    /* ---------- 第 5 章：插值法 (5 题) ---------- */
    "p188-3": [
      { scene: 0, title: "一次线性插值 L₁(0.826)（挑最近的 2 个节点）", body: "待求点 x = 0.826 落在 [0.82, 0.83] 内，只用最近两点 x₀=0.82, x₁=0.83：\n公式：<code>L₁(x) = y₀·(x−x₁)/(x₀−x₁) + y₁·(x−x₀)/(x₁−x₀)</code>\n权重：(0.826−0.83)/(−0.01) = <strong>0.4</strong>，(0.826−0.82)/0.01 = <strong>0.6</strong>\n加权求和：<code>L₁(0.826) = 0.4 y₀ + 0.6 y₁</code>" },
      { scene: 1, title: "二次抛物线插值 L₂(0.826)（挑最近的 3 个节点）", body: "取 0.81, 0.82, 0.83 三个节点，分别算 3 个 Lagrange 基函数 l₀(0.826), l₁(0.826), l₂(0.826)（自检：三个权重之和必等于 1！），再算 <code>∑ yᵢ lᵢ(0.826)</code>。" },
      { scene: 2, title: "算总误差界 = 截断误差界 + 舍入误差界", body: "① 截断误差：<code>|Rₙ(x)| ≤ [Mₙ₊₁ / (n+1)!] · ∏|x − xᵢ|</code>\n② 舍入误差（切勿漏算！）：每个函数表值有 ε = ½×10⁻⁵ 误差，传播后为 <code>ε · ∑|lᵢ(x)|</code>\n③ 两者相加即得严格总误差界！" }
    ],
    "p188-7": [
      { scene: 0, title: "逐格算一阶均差 f[xᵢ, xᵢ₊₁]", body: "公式：<code>f[xᵢ, xᵢ₊₁] = (yᵢ₊₁ − yᵢ) / (xᵢ₊₁ − xᵢ)</code>\n（其实就是相邻两点的割线斜率，按行逐格填入均差表第 1 列）" },
      { scene: 1, title: "算二阶与三阶均差（盯紧分母跨度！）", body: "二阶：<code>f[xᵢ, xᵢ₊₁, xᵢ₊₂] = (f[xᵢ₊₁, xᵢ₊₂] − f[xᵢ, xᵢ₊₁]) / (xᵢ₊₂ − xᵢ)</code>\n三阶：分母是 <strong>x₃ − x₀</strong>（最常犯错的地方：分子是“下减上”，分母跨度是“最底节点 − 最顶节点”！）" },
      { scene: 2, title: "抄第一行对角线拼出 N₃(x) 与余项", body: "直接抄均差表每列最上面那个数作为系数：\n<code>N₃(x) = f[x₀] + f[x₀,x₁](x−x₀) + f[x₀,x₁,x₂](x−x₀)(x−x₁) + f[x₀,x₁,x₂,x₃](x−x₀)(x−x₁)(x−x₂)</code>" }
    ],
    "p189-9": [
      { scene: 0, title: "用标准两点三次 Hermite 基函数展开 H₃(x)", body: "已知 x₀, x₁ 两点的函数值与导数值共 4 个条件，确定唯一 3 次多项式。\n换元 <code>t = (x − x₀)/h</code>（t ∈ [0, 1]），代入 4 个标准基函数：\n• <code>α₀(t) = (1+2t)(1−t)²</code>，<code>α₁(t) = (3−2t)t²</code>\n• <code>β₀(t) = t(1−t)²·h</code>，<code>β₁(t) = (t−1)t²·h</code>" },
      { scene: 1, title: "合并同类项并代回验证 4 个条件", body: "算出 <code>H₃(t) = y₀α₀ + y₁α₁ + y₀'β₀ + y₁'β₁</code>，化简成多项式。\n代入 x = 1.5（即 t = 1）与两端导数，4 个条件全部精准吻合 ✓！" }
    ],
    "p189-10": [
      { scene: 0, title: "巧设 p(x) = ax³ + bx²，联立解出系数 a, b", body: "利用条件 <code>p(0) = 0</code> 与 <code>p'(0) = 0</code>，直接断定常数项和一次项都是 0！\n省去 4×4 方程组，直接设 <code>p(x) = ax³ + bx²</code>，只需代入另外 2 个条件解 2×2 方程组即秒杀！" },
      { scene: 1, title: "写出重节点 Hermite 余项公式", body: "因为 x = 0 用了函数值和导数值（算 2 重节点），其余单节点算 1 重：\n<strong>R(x) = [f⁽⁴⁾(ξ) / 4!] · x² (x − x₁)(x − x₂)</strong>（重数决定幂次，总次数 = 4，分母 = 4! = 24！）" }
    ],
    "p189-14": [
      { scene: 0, title: "算各段步长 hᵢ 与割线斜率 δᵢ", body: "① 步长：<code>hᵢ = xᵢ₊₁ − xᵢ</code>\n② 割线斜率：<code>δᵢ = (yᵢ₊₁ − yᵢ) / hᵢ</code>\n③ 权重与右端：<code>μᵢ = hᵢ₋₁/(hᵢ₋₁+hᵢ)</code>，<code>λᵢ = 1 − μᵢ</code>，<code>dᵢ = 6(δᵢ − δᵢ₋₁)/(hᵢ₋₁+hᵢ)</code>" },
      { scene: 1, title: "自然边界 M₀ = M₃ = 0，解 2×2 三弯矩方程求 M₁, M₂", body: "把 M₀ = M₃ = 0 代入三弯矩方程组 <code>μᵢ Mᵢ₋₁ + 2Mᵢ + λᵢ Mᵢ₊₁ = dᵢ</code>，瞬间变成只含 M₁, M₂ 的 2×2 方程组，消元直接解出 M₁ 与 M₂！" },
      { scene: 2, title: "套标准分段公式写出 3 段三次样条 S(x)", body: "在每段 [xᵢ, xᵢ₊₁] 上套公式：\n<code>Sᵢ(x) = [Mᵢ(xᵢ₊₁−x)³ + Mᵢ₊₁(x−xᵢ)³]/(6hᵢ) + (yᵢ − Mᵢhᵢ²/6)(xᵢ₊₁−x)/hᵢ + (yᵢ₊₁ − Mᵢ₊₁hᵢ²/6)(x−xᵢ)/hᵢ</code>\n（每段都是光滑衔接的三次曲线，二阶导数连续！）" }
    ],

    /* ---------- 第 6 章：函数逼近与最小二乘拟合 (3 题) ---------- */
    "p223-6": [
      { scene: 0, title: "在 [0, 2] 上算 5 个定积分内积填入法方程", body: "内积 <code>(g, h) = ∫₀² g(x)h(x)dx</code>，基函数 {1, x}：\n• <code>(1,1) = ∫₀² 1 dx = 2</code>，<code>(1,x) = ∫₀² x dx = 2</code>，<code>(x,x) = ∫₀² x² dx = 8/3</code>\n• <code>(eˣ,1) = e² − 1</code>，分部积分 <code>(eˣ,x) = [(x−1)eˣ]₀² = e² + 1</code>" },
      { scene: 1, title: "两式相减巧消 e²，手算解出 a₁ 与 a₀", body: "法方程组：① <code>2a₀ + 2a₁ = e² − 1</code>；② <code>2a₀ + (8/3)a₁ = e² + 1</code>\n• ② − ①：<code>(2/3)a₁ = 2 ⇒ </code><strong>a₁ = 3</strong>\n• 代回 ①：<code>2a₀ + 6 = e² − 1 ⇒ </code><strong>a₀ = (e² − 7)/2 ≈ 0.194528</strong>" },
      { scene: 2, title: "写逼近直线并算均方误差 ‖eˣ − p₁*‖₂", body: "最佳一次逼近：<strong>p₁*(x) = 3x + (e²−7)/2</strong>。\n误差公式：<code>‖f − p₁*‖₂² = ∫₀² e²ˣdx − a₀(e²−1) − a₁(e²+1) = e² − 7 ≈ 0.3891</code>\n开根号得：<strong>‖eˣ − p₁*‖₂ = √(e²−7) ≈ 0.623744</strong>" }
    ],
    "p223-9": [
      { scene: 0, title: "逐项汇总 8 组数据的 4 个求和量", body: "xᵢ = −1,0,1,2,3,4,5,6；yᵢ = 10,9,7,5,4,3,0,−1（n = 8）：\n• <code>Σxᵢ = 20</code>，<code>Σxᵢ² = 1+0+1+4+9+16+25+36 = 92</code>\n• <code>Σyᵢ = 37</code>，<code>Σxᵢyᵢ = −10+0+7+10+12+12+0−6 = 25</code>" },
      { scene: 1, title: "解 2×2 法方程组求斜率 a 与截距 b", body: "设 y = ax + b，法方程：① <code>92a + 20b = 25</code>；② <code>20a + 8b = 37</code>\n• 2×① − 5×② 消 b：<code>(184 − 100)a = 50 − 185 = −135 ⇒ </code><strong>a = −45/28 ≈ −1.6071</strong>\n• 代回 ②：<code>8b = 37 + 900/28 = 484/7 ⇒ </code><strong>b = 121/14 ≈ 8.6429</strong>" },
      { scene: 2, title: "写拟合直线并核算残差平方和 S", body: "拟合直线：<strong>y = −(45/28)x + 121/14</strong>。\n把 8 个点代入算残差 <code>rᵢ = yᵢ − ŷᵢ</code> 并平方相加：\n<strong>S = Σrᵢ² = 39/28 ≈ 1.3929</strong>，均方根误差 <code>RMSE = √(S/8) ≈ 0.4173</code>。" }
    ],
    "p223-10": [
      { scene: 0, title: "两边取自然对数 y → z = ln y 并求和", body: "模型 <code>y = c e^{ax}</code> 两边取 ln ⇒ <code>z = ln y = b + ax</code>（其中 <strong>b = ln c</strong>）。\n对 5 组点算 zᵢ = ln yᵢ：0.405465, 0.916291, 1.252763, 1.609438, 2.014903。\n汇总（n=5）：<code>Σx = 10, Σx² = 30, Σz ≈ 6.198860, Σxz ≈ 16.309742</code>。" },
      { scene: 1, title: "解线性法方程求斜率 a 与对数截距 b", body: "法方程：① <code>5b + 10a = 6.198860</code>；② <code>10b + 30a = 16.309742</code>\n• ② − 2×①：<code>10a = 3.912023 = ln 50 ⇒ </code><strong>a ≈ 0.391202</strong>\n• 代回 ①：<code>5b = 6.198860 − 3.912023 = 2.286837 ⇒ </code><strong>b ≈ 0.457367</strong>" },
      { scene: 2, title: "防坑关键一步：还原 c = eᵇ！", body: "因为 b = ln c，千万不能直接把 b 当 c！\n取指数还原：<strong>c = e^{0.457367} ≈ 1.579909</strong>\n最终指数曲线：<strong>y ≈ 1.5799 e^{0.3912 x}</strong> ✓" }
    ],

    /* ---------- 第 7 章：数值积分 (5 题) ---------- */
    "p274-3": [
      { scene: 0, title: "代入 f(x) = 1, x, x² 列 3×3 待定系数方程组", body: "求积公式 <code>∫₀² f(x)dx ≈ C₀f(0) + C₁f(1) + C₂f(2)</code>。\n令 1, x, x² 精确成立：\n• f=1：<code>C₀ + C₁ + C₂ = ∫₀² 1 dx = 2</code>\n• f=x：<code>0·C₀ + 1·C₁ + 2·C₂ = ∫₀² x dx = 2</code>\n• f=x²：<code>0·C₀ + 1·C₁ + 4·C₂ = ∫₀² x² dx = 8/3</code>" },
      { scene: 1, title: "消元回代解出 C₀, C₁, C₂（即 Simpson 公式）", body: "• 第 3 式 − 第 2 式：<code>2C₂ = 8/3 − 2 = 2/3 ⇒ </code><strong>C₂ = 1/3</strong>\n• 代回第 2 式：<code>C₁ = 2 − 2/3 = </code><strong>4/3</strong>\n• 代回第 1 式：<code>C₀ = 2 − 4/3 − 1/3 = </code><strong>1/3</strong>" },
      { scene: 2, title: "依次检验 x³ 与 x⁴，锁定代数精度 m = 3", body: "• 检 x³：精确值 ∫₀² x³dx = 4；公式值 = (1/3)·0 + (4/3)·1 + (1/3)·8 = 12/3 = 4 ✓（成立！）\n• 检 x⁴：精确值 ∫₀² x⁴dx = 32/5 = 6.4；公式值 = (4/3)·1 + (1/3)·16 = 20/3 ≈ 6.667 ≠ 6.4 ✗\n结论：<strong>代数精度 = 3</strong>！" }
    ],
    "p274-4": [
      { scene: 0, title: "代入 f(x) = 1, x, x² 列方程组（含导数项 f'(0)）", body: "公式 <code>∫₀¹ f(x)dx ≈ C₀f(0) + C₁f(1) + B₀f'(0)</code>。\n• f=1 (f'=0)：<code>C₀ + C₁ = 1</code>\n• f=x (f'=1)：<code>C₁ + B₀ = 1/2</code>\n• f=x² (f'=2x, f'(0)=0)：<code>C₁ = 1/3</code>" },
      { scene: 1, title: "从下往上秒解 C₁, C₀, B₀", body: "• 由第 3 式直接得：<strong>C₁ = 1/3</strong>\n• 代回第 1 式：<strong>C₀ = 1 − 1/3 = 2/3</strong>\n• 代回第 2 式：<strong>B₀ = 1/2 − 1/3 = 1/6</strong>" },
      { scene: 2, title: "代入 f(x) = x³ 反解余项系数 k", body: "余项形式 <code>R(f) = k f‴(ξ)</code>，代入 f(x) = x³（其三阶导数恒为 <code>(x³)‴ ≡ 6</code>）：\n• 精确积分：<code>∫₀¹ x³ dx = 1/4</code>；公式值：<code>(2/3)·0 + (1/3)·1 + (1/6)·0 = 1/3</code>\n• <code>R(x³) = 1/4 − 1/3 = −1/12 = k · 6 ⇒ </code><strong>k = −1/72</strong>！" }
    ],
    "p274-6": [
      { scene: 0, title: "逐阶求导，在 [1, 2] 上锁定 M₂ 与 M₄", body: "f(x) = x ln x：\n• f'(x) = ln x + 1；<code>f''(x) = 1/x</code> ⇒ [1, 2] 上最大绝对值 <strong>M₂ = 1</strong>（在 x=1 处）\n• <code>f‴(x) = −1/x²</code>；<code>f⁽⁴⁾(x) = 2/x³</code> ⇒ [1, 2] 上最大绝对值 <strong>M₄ = 2</strong>（在 x=1 处）" },
      { scene: 1, title: "复合梯形公式反解等分数 n", body: "误差公式（b−a = 1, h = 1/n）：<code>|R_T| ≤ [(b−a)/12] h² M₂ = 1/(12n²) ≤ 10⁻⁵</code>\n解得：<code>n² ≥ 10⁵/12 ≈ 8333.3 ⇒ n ≥ 91.29</code>，向上取整 <strong>n = 92 等份</strong>！" },
      { scene: 2, title: "复合 Simpson 公式反解等分数 n", body: "误差公式（h = 1/(2n) 或子区间半步长）：<code>|R_S| ≤ [1/(2880 n⁴)] M₄ = 2/(2880 n⁴) ≤ 10⁻⁵</code>\n解得：<code>n⁴ ≥ 69.44 ⇒ n ≥ 2.89</code>，向上取整仅需 <strong>n = 3 等份（7 个节点）</strong>！" }
    ],
    "p274-9": [
      { scene: 0, title: "算 0~3 阶加权矩 μₖ = ∫₀¹ xᵏ / √x dx", body: "化简被积函数 <code>xᵏ / √x = x^{k − 1/2}</code>，直接积分得通项 <code>μₖ = 2 / (2k + 1)</code>：\n<strong>μ₀ = 2，μ₁ = 2/3，μ₂ = 2/5，μ₃ = 2/7</strong>" },
      { scene: 1, title: "用正交条件求 ω₂(x) = x² + bx + c 与 Gauss 节点", body: "要求 ω₂(x) 与 1 和 x 都带权正交：\n① <code>(ω₂, 1) = μ₂ + bμ₁ + cμ₀ = 0 ⇒ 2/5 + (2/3)b + 2c = 0</code>\n② <code>(ω₂, x) = μ₃ + bμ₂ + cμ₁ = 0 ⇒ 2/7 + (2/5)b + (2/3)c = 0</code>\n解得 <code>b = −6/7, c = 3/35</code> ⇒ <code>35x² − 30x + 3 = 0</code> ⇒ <strong>x₀,₁ = (15 ± 2√30) / 35</strong>" },
      { scene: 2, title: "解权重 A₀, A₁ 并验算 3 次代数精度", body: "由 <code>A₀ + A₁ = μ₀ = 2</code> 与 <code>A₀x₀ + A₁x₁ = μ₁ = 2/3</code> 解得：\n<strong>A₀,₁ = 1 ± √30 / 18</strong>（2 点 Gauss 公式代数精度自动达到 2n−1 = 3！）" }
    ],
    "p274-10": [
      { scene: 0, title: "把积分区间 [0, 1] 线性映射到标准区间 [−1, 1]", body: "换元公式：<code>x = (a+b)/2 + [(b−a)/2]·t = (1 + t) / 2</code>，<code>dx = (1/2) dt</code>。\n切记前面必须乘雅可比因子 <strong>(b−a)/2 = 1/2</strong>！" },
      { scene: 1, title: "把标准两点 Gauss 节点 ±1/√3 映射回 [0, 1]", body: "标准节点 t₀ = −1/√3 ≈ −0.577350，t₁ = +1/√3 ≈ 0.577350，权重 A₀ = A₁ = 1。\n映射回 [0, 1]：<code>x₀ = (1 − 1/√3)/2 ≈ 0.211325</code>，<code>x₁ = (1 + 1/√3)/2 ≈ 0.788675</code>。\n分别算函数值 f(x) = x² eˣ：f(x₀) ≈ 0.055178，f(x₁) ≈ 1.368857。" },
      { scene: 2, title: "加权平均求积分并与精确值 e − 2 对比", body: "<code>I ≈ (1/2)[1·f(x₀) + 1·f(x₁)] = (1/2)(0.055178 + 1.368857) = </code><strong>0.712018</strong>。\n精确值 <code>e − 2 ≈ 0.718282</code>，仅算 2 个点误差就不到 0.0063！" }
    ],

    /* ---------- 第 8 章：常微分方程与考前高频专题 (5 题) ---------- */
    "ch1-stab": [
      { scene: 0, title: "推导递推式 Iₙ + 5Iₙ₋₁ = 1/n 与初值 I₀", body: "合并积分：<code>Iₙ + 5Iₙ₋₁ = ∫₀¹ [xⁿ + 5xⁿ⁻¹]/(x+5) dx = ∫₀¹ xⁿ⁻¹ dx = 1/n</code>。\n初值：<code>I₀ = ∫₀¹ 1/(x+5) dx = ln(6/5) ≈ 0.18232156</code>（8 位小数舍入误差 |ε₀| ≤ 5×10⁻⁹）。" },
      { scene: 1, title: "正向递推 Iₙ = 1/n − 5Iₙ₋₁：误差每步 × (−5)", body: "设真值 Iₙ 与计算值 Ĩₙ 差 εₙ，则 <code>εₙ = −5 εₙ₋₁ = (−5)ⁿ ε₀</code>。\n14 步后放大 5¹⁴ ≈ 6.1×10⁹ 倍，导致 <strong>I₁₄ 炸成 19.58</strong>（真值仅 0.0112）！" },
      { scene: 2, title: "反向递推 Iₙ₋₁ = (1/n − Iₙ)/5：误差每步 ÷ 5", body: "反写递推式：误差传播因子变成 <strong>|−1/5| = 0.2 < 1</strong>！\n随便粗估 I₁₈ = 0（误差约 0.009），倒推 4 步到 I₁₄ 误差缩小 5⁴ = 625 倍 ⇒ <strong>I₁₄ ≈ 0.011215</strong>（稳定收敛 ✓）！" }
    ],
    "ch4-steffensen": [
      { scene: 0, title: "从 x₀ = 0.5 连算两步构造三点", body: "φ(x) = e⁻ˣ：\n• <code>y₀ = φ(0.5) = e⁻⁰·⁵ ≈ 0.606531</code>\n• <code>z₀ = φ(0.606531) = e⁻⁰·⁶⁰⁶⁵³¹ ≈ 0.545239</code>" },
      { scene: 1, title: "算差分 Δx₀, Δ²x₀，代入 Δ² 公式得 x₁", body: "• <code>Δx₀ = y₀ − x₀ = 0.606531 − 0.5 = 0.106531</code>\n• <code>Δ²x₀ = z₀ − 2y₀ + x₀ = 0.545239 − 1.213062 + 0.5 = −0.167823</code>\n• <code>x₁ = 0.5 − (0.106531)² / (−0.167823) = </code><strong>0.567624</strong>" },
      { scene: 2, title: "以 x₁ 为新起点再做 1 轮：直达 6 位精确根", body: "• <code>y₁ = e⁻⁰·⁵⁶⁷⁶²⁴ = 0.566871</code>，<code>z₁ = e⁻⁰·⁵⁶⁶⁸⁷¹ = 0.567298</code>\n• 再套 Δ² 公式得：<strong>x₂ = 0.567143</strong>（与精确根 6 位全吻合，免求导却达二阶收敛！）" }
    ],
    "ch5-gershgorin": [
      { scene: 0, title: "逐行读取圆心 aᵢᵢ 与半径 rᵢ = ∑_{j≠i}|aᵢⱼ|", body: "A = [[4, 1, 0], [1, 0, −1], [1, 1, −4]]：\n• 第 1 行：圆心 4，半径 |1|+|0| = 1 ⇒ <strong>D₁: |z − 4| ≤ 1</strong>\n• 第 2 行：圆心 0，半径 |1|+|−1| = 2 ⇒ <strong>D₂: |z| ≤ 2</strong>\n• 第 3 行：圆心 −4，半径 |1|+|1| = 2 ⇒ <strong>D₃: |z + 4| ≤ 2</strong>" },
      { scene: 1, title: "判别三个圆盘的连通性", body: "看实轴投影区间：\n• D₃ = [−6, −2] 与 D₂ = [−2, 2] 在 z = −2 处相切连成 1 个连通分支（含 2 个圆盘）。\n• D₁ = [3, 5] 与它们隔着 (2, 3) 空隙，<strong>严格孤立</strong>！" },
      { scene: 2, title: "套第二圆盘定理 + 共轭成对推论锁定实特征值", body: "① 由第二圆盘定理：孤立圆盘 D₁ 内恰有 <strong>1 个</strong>特征值；D₂ ∪ D₃ 内恰有 2 个特征值。\n② 因 A 为实矩阵，复特征值必须共轭成对出现，故 D₁ 里的单个特征值必为<strong>实数 λ₁ ∈ [3, 5]</strong>！" }
    ],
    "ch8-romberg": [
      { scene: 0, title: "j = 0, 1：算基础梯形并首次 4/3 外推", body: "• <code>T(0,0) = (1/2)(e⁰ + e¹) = 1.8591409</code>\n• <code>T(1,0) = (1/2)T(0,0) + (1/2)e^{0.5} = 1.7539311</code>\n• 首次外推（等价 Simpson）：<code>T(1,1) = (4×1.7539311 − 1.8591409)/3 = </code><strong>1.7188612</strong>" },
      { scene: 1, title: "j = 2：二分算 T(2,0)，依次按 4/3 与 16/15 外推", body: "• <code>T(2,0) = (1/2)T(1,0) + (1/4)(e^{0.25}+e^{0.75}) = 1.7272219</code>\n• <code>T(2,1) = (4T(2,0) − T(1,0))/3 = 1.7183188</code>\n• 二次外推（等价 Cotes）：<code>T(2,2) = (16×1.7183188 − 1.7188612)/15 = </code><strong>1.7182827</strong>" },
      { scene: 2, title: "j = 3：按 64/63 外推得 T(3,3)（7 位全准！）", body: "• <code>T(3,0) = 1.7205186</code> → <code>T(3,1) = 1.7182824</code> → <code>T(3,2) = 1.7182818</code>\n• 三次外推：<code>T(3,3) = (64T(3,2) − T(2,2))/63 = </code><strong>1.7182818</strong>（与真值 e−1 误差仅 2.8×10⁻⁸！）" }
    ],
    "ch9-ode-euler": [
      { scene: 0, title: "显式 Euler（1 阶）：只用左端点斜率推进", body: "公式：<code>yₙ₊₁ = yₙ + h f(xₙ, yₙ)</code>，代入 f = −y+x+1, h = 0.1：\n• n=0：<code>f(0, 1) = −1 + 0 + 1 = 0 ⇒ y₁ = 1 + 0.1×0 = </code><strong>1.0000</strong>\n• n=1：<code>f(0.1, 1) = −1 + 0.1 + 1 = 0.1 ⇒ y₂ = 1 + 0.1×0.1 = </code><strong>1.0100</strong>" },
      { scene: 1, title: "改进 Euler（预估-校正，2 阶）：左右斜率取平均", body: "① 预估：<code>ȳ₁ = y₀ + 0.1 f(0, 1) = 1.0000</code>\n② 算右端预估斜率：<code>f(0.1, ȳ₁) = −1 + 0.1 + 1 = 0.1</code>\n③ 校正取平均：<code>y₁ = 1 + (0.1/2)(0 + 0.1) = </code><strong>1.0050</strong>（精确值 1.0048，准 30 倍！）" },
      { scene: 2, title: "梯形法（2 阶隐式）：线性方程直接移项解", body: "列式：<code>y₁ = y₀ + 0.05[(−y₀ + 0 + 1) + (−y₁ + 0.1 + 1)]</code>\n把右边 −0.05y₁ 移到左边合并：\n<code>1.05 y₁ = 0.95×1 + 0.05×2.1 = 1.055 ⇒ </code><strong>y₁ = 1.055 / 1.05 ≈ 1.0048 ✓</strong>" }
    ]
  };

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
          <section id="stepBoard" class="step-board hidden" aria-label="零跳步完整手算过程"></section>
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
      this.stepBoard = qs("#stepBoard");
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

    _renderStepBoard(prob) {
      if (!this.stepBoard) return;
      const steps = DETAILED_STEPS[prob.id];
      if (!steps || !steps.length) {
        this.stepBoard.classList.add("hidden");
        this.stepBoard.innerHTML = "";
        return;
      }
      this.stepBoard.classList.remove("hidden");
      const collapsed = this.stepBoard.classList.contains("collapsed");
      this.stepBoard.innerHTML = `
        <div class="step-board-head">
          <div class="step-board-title">
            <span>📝 零跳步完整手算过程（与上方动画同步）</span>
            <span class="step-board-sub">点击任意步骤可直接跳播对应动画幕</span>
          </div>
          <button id="stepToggleBtn" class="step-toggle-btn" type="button">${collapsed ? "展开详细步骤 ▾" : "收起步骤 ▴"}</button>
        </div>
        <div class="step-list">
          ${steps.map((st, idx) => `
            <div class="step-item" data-step-idx="${idx}" data-scene="${st.scene}">
              <div class="step-num">步骤 ${idx + 1}</div>
              <div class="step-content">
                <div class="step-heading">${st.title}</div>
                <div class="step-math">${st.body}</div>
              </div>
            </div>
          `).join("")}
        </div>
      `;
      const toggleBtn = qs("#stepToggleBtn", this.stepBoard);
      if (toggleBtn) {
        toggleBtn.onclick = () => {
          const isCollapsed = this.stepBoard.classList.toggle("collapsed");
          toggleBtn.textContent = isCollapsed ? "展开详细步骤 ▾" : "收起步骤 ▴";
        };
      }
      qsa(".step-item", this.stepBoard).forEach(item => {
        item.onclick = () => {
          const scIdx = parseInt(item.dataset.scene, 10) || 0;
          this.playFrom(scIdx, false);
        };
      });
      this._highlightStep(this.currentSceneIdx);
    }

    _highlightStep(sceneIdx) {
      if (!this.stepBoard) return;
      qsa(".step-item", this.stepBoard).forEach(item => {
        const match = parseInt(item.dataset.scene, 10) === sceneIdx;
        item.classList.toggle("active", match);
      });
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
      this._renderStepBoard(prob);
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
