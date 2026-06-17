import { useState, useEffect, useMemo } from 'react';
import {
  Plus,
  Search,
  Download,
  Upload,
  Edit2,
  Trash2,
  Filter,
  BookOpen,
  History,
} from 'lucide-react';

import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import Table from '../components/ui/Table';
import useTerminologyStore from '../store/useTerminologyStore';
import { LANGUAGE_NAMES, getLanguageName } from '../utils/languageUtils';
import type { TermEntry, CorrectionRecord, LanguageCode, TermCategory } from '../types';

// Tab 类型定义
type TabKey = 'terms' | 'corrections';

// 表单数据类型
interface TermFormData {
  sourceLanguage: LanguageCode;
  targetLanguage: LanguageCode;
  sourceTerm: string;
  targetTerm: string;
  category: TermCategory;
}

// 修正记录 mock 数据
const MOCK_CORRECTION_RECORDS: CorrectionRecord[] = [
  {
    id: 'corr-001',
    messageId: 'msg-001',
    sourceLanguage: 'en-US',
    targetLanguage: 'zh-CN',
    originalTranslation: '智能手表专业版',
    correctedTranslation: '智能手表Pro',
    correctedBy: '张三',
    correctedAt: Date.now() - 1 * 24 * 60 * 60 * 1000,
    appliedToTerminology: true,
  },
  {
    id: 'corr-002',
    messageId: 'msg-002',
    sourceLanguage: 'ja-JP',
    targetLanguage: 'zh-CN',
    originalTranslation: '保证期间',
    correctedTranslation: '质保期',
    correctedBy: '李四',
    correctedAt: Date.now() - 2 * 24 * 60 * 60 * 1000,
    appliedToTerminology: false,
  },
  {
    id: 'corr-003',
    messageId: 'msg-003',
    sourceLanguage: 'en-US',
    targetLanguage: 'zh-CN',
    originalTranslation: '回报和交换政策',
    correctedTranslation: '退换货政策',
    correctedBy: '王五',
    correctedAt: Date.now() - 3 * 24 * 60 * 60 * 1000,
    appliedToTerminology: false,
  },
  {
    id: 'corr-004',
    messageId: 'msg-004',
    sourceLanguage: 'ko-KR',
    targetLanguage: 'zh-CN',
    originalTranslation: '顺序编号',
    correctedTranslation: '订单号',
    correctedBy: '赵六',
    correctedAt: Date.now() - 4 * 24 * 60 * 60 * 1000,
    appliedToTerminology: true,
  },
  {
    id: 'corr-005',
    messageId: 'msg-005',
    sourceLanguage: 'en-US',
    targetLanguage: 'zh-CN',
    originalTranslation: '促销代码',
    correctedTranslation: '优惠码',
    correctedBy: '孙七',
    correctedAt: Date.now() - 5 * 24 * 60 * 60 * 1000,
    appliedToTerminology: false,
  },
  {
    id: 'corr-006',
    messageId: 'msg-006',
    sourceLanguage: 'es-ES',
    targetLanguage: 'zh-CN',
    originalTranslation: '扩展保证',
    correctedTranslation: '延保服务',
    correctedBy: '周八',
    correctedAt: Date.now() - 6 * 24 * 60 * 60 * 1000,
    appliedToTerminology: false,
  },
];

// 语言代码列表
const LANGUAGE_CODES = Object.keys(LANGUAGE_NAMES) as LanguageCode[];

// 分类选项
const CATEGORY_OPTIONS: { value: TermCategory; label: string }[] = [
  { value: 'product', label: '产品术语' },
  { value: 'industry', label: '行业术语' },
  { value: 'general', label: '通用术语' },
];

// 分类颜色映射
const CATEGORY_BADGE_CLASS: Record<TermCategory, string> = {
  product: 'bg-primary-50 text-primary-700 border border-primary-200',
  industry: 'bg-accent-50 text-accent-700 border border-accent-200',
  general: 'bg-neutral-100 text-neutral-700',
};

// 格式化时间戳
function formatTimestamp(ts?: number): string {
  if (!ts) return '-';
  const date = new Date(ts);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// 术语管理页面组件
export default function Terminology() {
  // 从 Store 获取状态和方法
  const { terms, fetchTerms, addTerm, updateTerm, deleteTerm } = useTerminologyStore();

  // 当前激活的 Tab
  const [activeTab, setActiveTab] = useState<TabKey>('terms');

  // 搜索关键词
  const [searchKeyword, setSearchKeyword] = useState('');

  // 筛选条件
  const [filterSourceLang, setFilterSourceLang] = useState<LanguageCode | ''>('');
  const [filterTargetLang, setFilterTargetLang] = useState<LanguageCode | ''>('');
  const [filterCategory, setFilterCategory] = useState<TermCategory | ''>('');

  // 分页状态
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Modal 状态
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTerm, setEditingTerm] = useState<TermEntry | null>(null);

  // 表单数据
  const [formData, setFormData] = useState<TermFormData>({
    sourceLanguage: 'en-US',
    targetLanguage: 'zh-CN',
    sourceTerm: '',
    targetTerm: '',
    category: 'general',
  });

  // 修正记录状态（mock 数据）
  const [correctionRecords, setCorrectionRecords] = useState<CorrectionRecord[]>(MOCK_CORRECTION_RECORDS);

  // 组件挂载时获取术语列表
  useEffect(() => {
    fetchTerms();
  }, [fetchTerms]);

  // 过滤后的术语列表
  const filteredTerms = useMemo(() => {
    return terms.filter((term) => {
      // 关键词搜索（源术语或目标术语）
      const keywordMatch =
        !searchKeyword ||
        term.sourceTerm.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        term.targetTerm.toLowerCase().includes(searchKeyword.toLowerCase());

      // 源语言筛选
      const sourceLangMatch = !filterSourceLang || term.sourceLanguage === filterSourceLang;

      // 目标语言筛选
      const targetLangMatch = !filterTargetLang || term.targetLanguage === filterTargetLang;

      // 分类筛选
      const categoryMatch = !filterCategory || term.category === filterCategory;

      return keywordMatch && sourceLangMatch && targetLangMatch && categoryMatch;
    });
  }, [terms, searchKeyword, filterSourceLang, filterTargetLang, filterCategory]);

  // 分页后的数据
  const paginatedTerms = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredTerms.slice(startIndex, startIndex + pageSize);
  }, [filteredTerms, currentPage]);

  // 总页数
  const totalPages = Math.max(1, Math.ceil(filteredTerms.length / pageSize));

  // 重置表单
  const resetForm = () => {
    setFormData({
      sourceLanguage: 'en-US',
      targetLanguage: 'zh-CN',
      sourceTerm: '',
      targetTerm: '',
      category: 'general',
    });
    setEditingTerm(null);
  };

  // 打开新增 Modal
  const handleAddTerm = () => {
    resetForm();
    setModalOpen(true);
  };

  // 打开编辑 Modal
  const handleEditTerm = (term: TermEntry) => {
    setEditingTerm(term);
    setFormData({
      sourceLanguage: term.sourceLanguage,
      targetLanguage: term.targetLanguage,
      sourceTerm: term.sourceTerm,
      targetTerm: term.targetTerm,
      category: term.category,
    });
    setModalOpen(true);
  };

  // 提交表单
  const handleSubmit = async () => {
    if (!formData.sourceTerm.trim() || !formData.targetTerm.trim()) {
      return;
    }

    if (editingTerm) {
      // 更新术语
      await updateTerm(editingTerm.id, {
        ...formData,
        lastCorrectedAt: Date.now(),
      });
    } else {
      // 新增术语
      await addTerm(formData);
    }

    setModalOpen(false);
    resetForm();
  };

  // 删除术语
  const handleDeleteTerm = async (id: string) => {
    if (window.confirm('确定要删除该术语吗？')) {
      await deleteTerm(id);
    }
  };

  // 应用修正到术语库
  const handleApplyCorrection = (record: CorrectionRecord) => {
    if (record.appliedToTerminology) return;

    setCorrectionRecords((prev) =>
      prev.map((r) =>
        r.id === record.id ? { ...r, appliedToTerminology: true } : r
      )
    );

    // 同时添加到术语库
    addTerm({
      sourceLanguage: record.sourceLanguage,
      targetLanguage: record.targetLanguage,
      sourceTerm: '',
      targetTerm: record.correctedTranslation,
      category: 'general',
    });
  };

  // 术语列表表格列配置
  const termColumns = [
    {
      key: 'sourceTerm',
      title: '源术语',
      render: (row: TermEntry) => (
        <div className="font-medium text-neutral-800">{row.sourceTerm}</div>
      ),
    },
    {
      key: 'targetTerm',
      title: '目标术语',
      render: (row: TermEntry) => (
        <div className="text-neutral-700">{row.targetTerm}</div>
      ),
    },
    {
      key: 'languagePair',
      title: '语言对',
      render: (row: TermEntry) => (
        <div className="text-neutral-600">
          {getLanguageName(row.sourceLanguage)} → {getLanguageName(row.targetLanguage)}
        </div>
      ),
    },
    {
      key: 'category',
      title: '分类',
      render: (row: TermEntry) => (
        <Badge className={CATEGORY_BADGE_CLASS[row.category]}>
          {CATEGORY_OPTIONS.find((c) => c.value === row.category)?.label}
        </Badge>
      ),
    },
    {
      key: 'correctionCount',
      title: '修正次数',
      render: (row: TermEntry) => (
        <div className="text-neutral-600">{row.correctionCount}</div>
      ),
    },
    {
      key: 'lastCorrectedAt',
      title: '最后更新',
      render: (row: TermEntry) => (
        <div className="text-neutral-500 text-xs">
          {formatTimestamp(row.lastCorrectedAt ?? row.createdAt)}
        </div>
      ),
    },
    {
      key: 'actions',
      title: '操作',
      render: (row: TermEntry) => (
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleEditTerm(row)}
            className="h-8 w-8 p-0"
          >
            <Edit2 size={16} />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleDeleteTerm(row.id)}
            className="h-8 w-8 p-0 text-red-500 hover:text-red-600 hover:bg-red-50"
          >
            <Trash2 size={16} />
          </Button>
        </div>
      ),
    },
  ];

  // 修正记录表格列配置
  const correctionColumns = [
    {
      key: 'originalTranslation',
      title: '原文翻译',
      render: (row: CorrectionRecord) => (
        <div className="text-neutral-500 line-through">{row.originalTranslation}</div>
      ),
    },
    {
      key: 'correctedTranslation',
      title: '修正后翻译',
      render: (row: CorrectionRecord) => (
        <div className="font-medium text-neutral-800">{row.correctedTranslation}</div>
      ),
    },
    {
      key: 'languagePair',
      title: '语言对',
      render: (row: CorrectionRecord) => (
        <div className="text-neutral-600">
          {getLanguageName(row.sourceLanguage)} → {getLanguageName(row.targetLanguage)}
        </div>
      ),
    },
    {
      key: 'correctedAt',
      title: '修正时间',
      render: (row: CorrectionRecord) => (
        <div className="text-neutral-500 text-xs">{formatTimestamp(row.correctedAt)}</div>
      ),
    },
    {
      key: 'correctedBy',
      title: '操作人',
      render: (row: CorrectionRecord) => (
        <div className="text-neutral-600">{row.correctedBy}</div>
      ),
    },
    {
      key: 'applied',
      title: '已应用',
      render: (row: CorrectionRecord) => (
        <Badge variant={row.appliedToTerminology ? 'success' : 'default'}>
          {row.appliedToTerminology ? '已应用' : '未应用'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      title: '操作',
      render: (row: CorrectionRecord) => (
        <Button
          variant="primary"
          size="sm"
          disabled={row.appliedToTerminology}
          onClick={() => handleApplyCorrection(row)}
        >
          {row.appliedToTerminology ? '已应用' : '应用到术语库'}
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* 顶部操作栏 */}
      <Card>
        <div className="flex flex-col gap-4">
          {/* 标题区 */}
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-xl font-bold text-neutral-800">术语管理中心</h1>
              <p className="mt-1 text-sm text-neutral-500">管理专业词汇表，确保翻译一致性</p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="md">
                <Upload size={16} />
                批量导入
              </Button>
              <Button variant="secondary" size="md">
                <Download size={16} />
                导出
              </Button>
              <Button variant="primary" size="md" onClick={handleAddTerm}>
                <Plus size={16} />
                新增术语
              </Button>
            </div>
          </div>

          {/* 搜索和筛选区 */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex-1 min-w-[240px]">
              <Input
                placeholder="按术语搜索..."
                value={searchKeyword}
                onChange={(e) => {
                  setSearchKeyword(e.target.value);
                  setCurrentPage(1);
                }}
                leftIcon={<Search size={16} />}
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter size={16} className="text-neutral-400" />
              <select
                value={filterSourceLang}
                onChange={(e) => {
                  setFilterSourceLang(e.target.value as LanguageCode | '');
                  setCurrentPage(1);
                }}
                className="h-10 rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-700 focus:border-primary-500 focus:outline-none"
              >
                <option value="">全部源语言</option>
                {LANGUAGE_CODES.map((code) => (
                  <option key={code} value={code}>
                    {getLanguageName(code)}
                  </option>
                ))}
              </select>
              <select
                value={filterTargetLang}
                onChange={(e) => {
                  setFilterTargetLang(e.target.value as LanguageCode | '');
                  setCurrentPage(1);
                }}
                className="h-10 rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-700 focus:border-primary-500 focus:outline-none"
              >
                <option value="">全部目标语言</option>
                {LANGUAGE_CODES.map((code) => (
                  <option key={code} value={code}>
                    {getLanguageName(code)}
                  </option>
                ))}
              </select>
              <select
                value={filterCategory}
                onChange={(e) => {
                  setFilterCategory(e.target.value as TermCategory | '');
                  setCurrentPage(1);
                }}
                className="h-10 rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-700 focus:border-primary-500 focus:outline-none"
              >
                <option value="">全部分类</option>
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </Card>

      {/* Tabs 和内容区 */}
      <Card padding="none">
        {/* Tab 导航 */}
        <div className="flex border-b border-neutral-200">
          <button
            onClick={() => setActiveTab('terms')}
            className={`flex items-center gap-2 px-6 py-4 text-sm font-medium transition-colors border-b-2 ${
              activeTab === 'terms'
                ? 'border-accent-500 text-accent-600'
                : 'border-transparent text-neutral-500 hover:text-neutral-700'
            }`}
          >
            <BookOpen size={16} />
            专业词汇表
            <span className="ml-1 rounded-full bg-neutral-100 px-2 py-0.5 text-xs text-neutral-600">
              {filteredTerms.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('corrections')}
            className={`flex items-center gap-2 px-6 py-4 text-sm font-medium transition-colors border-b-2 ${
              activeTab === 'corrections'
                ? 'border-accent-500 text-accent-600'
                : 'border-transparent text-neutral-500 hover:text-neutral-700'
            }`}
          >
            <History size={16} />
            修正记录
            <span className="ml-1 rounded-full bg-neutral-100 px-2 py-0.5 text-xs text-neutral-600">
              {correctionRecords.length}
            </span>
          </button>
        </div>

        {/* Tab 内容 */}
        <div className="p-5">
          {activeTab === 'terms' && (
            <div className="space-y-4">
              {/* 术语表格 */}
              <Table columns={termColumns as any} data={paginatedTerms as any} />

              {/* 分页 */}
              <div className="flex items-center justify-between">
                <div className="text-sm text-neutral-500">
                  共 {filteredTerms.length} 条，第 {currentPage} / {totalPages} 页
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  >
                    上一页
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  >
                    下一页
                  </Button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'corrections' && (
            <Table columns={correctionColumns as any} data={correctionRecords as any} />
          )}
        </div>
      </Card>

      {/* 新增/编辑术语 Modal */}
      <Modal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          resetForm();
        }}
        title={editingTerm ? '编辑术语' : '新增术语'}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setModalOpen(false);
                resetForm();
              }}
            >
              取消
            </Button>
            <Button variant="primary" onClick={handleSubmit}>
              确认
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {/* 源语言 */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-neutral-700">
              源语言
            </label>
            <select
              value={formData.sourceLanguage}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, sourceLanguage: e.target.value as LanguageCode }))
              }
              className="h-10 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-700 focus:border-primary-500 focus:outline-none"
            >
              {LANGUAGE_CODES.map((code) => (
                <option key={code} value={code}>
                  {getLanguageName(code)}
                </option>
              ))}
            </select>
          </div>

          {/* 目标语言 */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-neutral-700">
              目标语言
            </label>
            <select
              value={formData.targetLanguage}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, targetLanguage: e.target.value as LanguageCode }))
              }
              className="h-10 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-700 focus:border-primary-500 focus:outline-none"
            >
              {LANGUAGE_CODES.map((code) => (
                <option key={code} value={code}>
                  {getLanguageName(code)}
                </option>
              ))}
            </select>
          </div>

          {/* 源术语 */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-neutral-700">
              源术语
            </label>
            <Input
              value={formData.sourceTerm}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, sourceTerm: e.target.value }))
              }
              placeholder="请输入源术语"
            />
          </div>

          {/* 目标术语 */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-neutral-700">
              目标术语
            </label>
            <Input
              value={formData.targetTerm}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, targetTerm: e.target.value }))
              }
              placeholder="请输入目标术语"
            />
          </div>

          {/* 分类 */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-neutral-700">
              分类
            </label>
            <select
              value={formData.category}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, category: e.target.value as TermCategory }))
              }
              className="h-10 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-700 focus:border-primary-500 focus:outline-none"
            >
              {CATEGORY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Modal>
    </div>
  );
}
