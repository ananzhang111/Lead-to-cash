import { Injectable, Logger } from '@nestjs/common';
import OpenAI from 'openai';
import { RetrievalService, ScoredChunk } from './retrieval.service';

@Injectable()
export class ChatService {
    private readonly logger = new Logger(ChatService.name);
    private openai: OpenAI;

    constructor(private retrieval: RetrievalService) {
        const apiKey = process.env.DEEPSEEK_API_KEY || process.env.OPENAI_API_KEY;
        const baseURL = process.env.OPENAI_BASE_URL || (process.env.DEEPSEEK_API_KEY ? "https://api.deepseek.com" : undefined);
        if (apiKey) {
            this.openai = new OpenAI({ apiKey, baseURL });
        }
    }

    async chat(question: string) {
        const fallbackAnswer = this.getFallbackAnswer(question);

        // 1. Retrieve Context
        let docs: ScoredChunk[] = [];
        try {
            docs = await this.retrieval.search(question, 3);
        } catch (e) {
            this.logger.warn(`Retrieval failed, falling back to rule-based answer: ${e.message}`);
        }
        const contextText = docs.map((d, i) => `[${i + 1}] ${d.content}`).join('\n\n');

        // 2. Construct Prompt
        const systemPrompt = `You are a helpful assistant for the Lead-to-Cash system.
Use the following context to answer the user's question.
If the answer is not in the context, provide a brief product guidance answer based on common Lead-to-Cash workflows.
Keep the answer practical and concise.

Context:
${contextText}`;

        this.logger.log(`Prompt constructed with ${docs.length} context chunks.`);

        // 3. Generate
        if (this.openai) {
            try {
                const completion = await this.openai.chat.completions.create({
                    model: process.env.LLM_MODEL || "gpt-4o",
                    messages: [
                        { role: "system", content: systemPrompt },
                        { role: "user", content: question },
                    ],
                });
                return {
                    answer: completion.choices[0].message.content,
                    sources: docs.map(d => d.documentTitle),
                };
            } catch (e) {
                this.logger.error(`Question was: ${JSON.stringify(question)}`);
                this.logger.error(`OpenAI Chat failed: ${e.message}`);
                return {
                    answer: fallbackAnswer,
                    sources: []
                };
            }
        }

        if (docs.length > 0) {
            return {
                answer: `${fallbackAnswer}\n\n我还找到了 ${docs.length} 段可参考的知识库内容，后续接入模型后可以基于这些文档给出更精准回答。`,
                sources: docs.map(d => d.documentTitle),
                debugContext: docs,
            };
        }

        return {
            answer: fallbackAnswer,
            sources: [],
        };
    }

    private getFallbackAnswer(question: string) {
        const q = question.toLowerCase().trim();

        if (!q) {
            return '你可以问我销售合同、采购合同、项目交付、回款、开票或知识库上传相关问题。';
        }

        if (q.includes('销售合同') && (q.includes('采购合同') || q.includes('关联'))) {
            return '如果你是从销售合同详情页进入新建采购合同，系统可以自动带出当前销售合同作为“关联销售合同”，并同步继承客户信息。这样更适合处理分包或采购场景。';
        }

        if (q.includes('合同')) {
            return '合同模块通常用于管理销售合同和采购合同。常见操作包括新建合同、关联合同、维护金额与日期、查看审批状态，以及跟踪后续开票、回款和项目执行。';
        }

        if (q.includes('采购')) {
            return '采购合同一般用于记录对供应商的采购或分包。建议先选择供应商，再选择关联销售合同；如果有关联合同，最终客户通常可以自动继承，减少重复录入。';
        }

        if (q.includes('项目') || q.includes('交付')) {
            return '项目交付模块通常用于承接已签约合同后的执行过程，比如项目立项、进度跟踪、里程碑、交付状态和回款联动。你可以先确认项目是否已从合同成功生成。';
        }

        if (q.includes('回款') || q.includes('收款') || q.includes('付款') || q.includes('资金')) {
            return '财务相关模块一般包括开票、收款、付款和资金流水管理。你可以按合同或项目维度追踪应收应付，并结合里程碑管理实际到账和付款进度。';
        }

        if (q.includes('发票') || q.includes('开票')) {
            return '开票流程通常基于合同或里程碑生成。建议先确认合同金额、客户信息和里程碑是否完整，再创建发票，后续可继续跟踪收款状态。';
        }

        if (q.includes('知识库') || q.includes('rag') || q.includes('文档')) {
            return '知识库页面用于上传企业文档，系统会对文档分块并建立检索索引。上传后，AI 助手可以基于这些文档回答更具体的问题。当前没有文档时，我也可以先提供基础流程说明。';
        }

        if (q.includes('客户') || q.includes('商机')) {
            return '商机管理通常从客户信息开始，逐步进入报价、合同、项目和回款阶段。建议先完善客户主体、联系人和商机信息，再推进后续合同流程。';
        }

        if (q.includes('你能做什么') || q.includes('help') || q.includes('能做什么')) {
            return '我目前可以先回答 Lead-to-Cash 系统里的基础使用问题，比如合同、采购、项目、财务、知识库和商机流程。等知识库文档上传后，我还能基于企业内部文档提供更准确的回答。';
        }

        return '我可以先给你基础使用说明。你可以试着问我：如何新建销售合同、如何关联采购合同、如何上传知识库文档、如何查看项目交付进度，或者如何跟踪开票与回款。';
    }
}
