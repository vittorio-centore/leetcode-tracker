"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchLeetCodeProblemsByPage = exports.fetchLeetCodeProblem = void 0;
const https_1 = require("firebase-functions/v2/https");
const ALLOWED_ORIGINS = ["http://localhost:3000", "http://localhost:3001", "https://leetcode-tracker-vc.web.app"];
// LeetCode GraphQL endpoint
const LEETCODE_GRAPHQL_URL = 'https://leetcode.com/graphql';
// GraphQL query to get problems by page
const PROBLEMS_LIST_QUERY = `
  query problemsetQuestionList($categorySlug: String, $limit: Int, $skip: Int, $filters: QuestionListFilterInput) {
    problemsetQuestionList: questionList(
      categorySlug: $categorySlug
      limit: $limit
      skip: $skip
      filters: $filters
    ) {
      total: totalNum
      questions: data {
        questionId
        questionFrontendId
        title
        titleSlug
        difficulty
        topicTags {
          name
          slug
        }
        isPaidOnly
        status
      }
    }
  }
`;
exports.fetchLeetCodeProblem = (0, https_1.onRequest)({
    region: "us-central1",
    invoker: "public"
}, async (req, res) => {
    console.log('🔍 fetchLeetCodeProblem called with:', {
        method: req.method,
        url: req.url,
        headers: req.headers,
        body: req.body,
        query: req.query
    });
    const origin = ALLOWED_ORIGINS.includes(req.headers.origin || "") ? req.headers.origin : ALLOWED_ORIGINS[0];
    // Handle preflight
    if (req.method === "OPTIONS") {
        console.log('📋 Handling OPTIONS preflight request');
        res.setHeader("Access-Control-Allow-Origin", origin);
        res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
        res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
        res.setHeader("Access-Control-Max-Age", "3600");
        res.status(204).send("");
        return;
    }
    try {
        res.setHeader("Access-Control-Allow-Origin", origin);
        res.setHeader("Vary", "Origin"); // correct caching
        const { frontendId } = req.body;
        console.log('📥 Request body:', req.body);
        console.log('🔢 Extracted frontendId:', frontendId);
        if (!frontendId) {
            console.log('❌ No frontendId provided, returning 400');
            res.status(400).json({ error: 'frontendId is required' });
            return;
        }
        console.log(`🔍 Fetching LeetCode problem ${frontendId}...`);
        // First, try to get a list of problems to find the one with this ID
        let targetProblem = null;
        // Search through first few pages to find the problem
        for (let page = 0; page <= 5; page++) {
            const problemsResponse = await fetch(LEETCODE_GRAPHQL_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'User-Agent': 'Mozilla/5.0 (compatible; LeetCodeTracker/1.0)'
                },
                body: JSON.stringify({
                    query: PROBLEMS_LIST_QUERY,
                    variables: {
                        categorySlug: '',
                        limit: 100,
                        skip: page * 100,
                        filters: {}
                    }
                })
            });
            if (!problemsResponse.ok) {
                throw new Error(`HTTP error! status: ${problemsResponse.status}`);
            }
            const problemsData = await problemsResponse.json();
            if (problemsData.errors) {
                console.error('GraphQL errors:', problemsData.errors);
                continue;
            }
            const questions = problemsData.data.problemsetQuestionList.questions;
            // Find the problem with matching frontend ID
            targetProblem = questions.find((q) => parseInt(q.questionFrontendId) === frontendId);
            if (targetProblem) {
                console.log(`✅ Found problem ${frontendId} on page ${page}: ${targetProblem.title}`);
                break;
            }
        }
        if (!targetProblem) {
            console.log(`❌ Problem ${frontendId} not found in first 5 pages`);
            res.status(404).json({ error: `Problem ${frontendId} not found` });
            return;
        }
        // Convert to our format
        const problem = {
            frontendId: parseInt(targetProblem.questionFrontendId),
            slug: targetProblem.titleSlug,
            title: targetProblem.title,
            difficulty: targetProblem.difficulty,
            tags: targetProblem.topicTags.map((tag) => ({
                name: tag.name,
                slug: tag.slug
            })),
            url: `https://leetcode.com/problems/${targetProblem.titleSlug}/`,
            lastSeenAt: new Date(),
            checksum: generateChecksum(targetProblem)
        };
        console.log(`✅ Returning problem:`, problem);
        res.status(200).json({ success: true, problem });
    }
    catch (error) {
        console.error('❌ Error in fetchLeetCodeProblem:', error);
        res.setHeader("Access-Control-Allow-Origin", origin);
        res.status(500).json({
            error: 'Failed to fetch problem',
            details: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});
exports.fetchLeetCodeProblemsByPage = (0, https_1.onRequest)({
    region: "us-central1",
    invoker: "public"
}, async (req, res) => {
    console.log('📄 fetchLeetCodeProblemsByPage called with:', {
        method: req.method,
        url: req.url,
        headers: req.headers,
        body: req.body,
        query: req.query
    });
    const origin = ALLOWED_ORIGINS.includes(req.headers.origin || "") ? req.headers.origin : ALLOWED_ORIGINS[0];
    // Handle preflight
    if (req.method === "OPTIONS") {
        console.log('📋 Handling OPTIONS preflight request');
        res.setHeader("Access-Control-Allow-Origin", origin);
        res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
        res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
        res.setHeader("Access-Control-Max-Age", "3600");
        res.status(204).send("");
        return;
    }
    try {
        res.setHeader("Access-Control-Allow-Origin", origin);
        res.setHeader("Vary", "Origin"); // correct caching
        const { page = 0, limit = 50 } = req.body;
        console.log('📥 Request body:', req.body);
        console.log('📄 Extracted page:', page, 'limit:', limit);
        console.log(`📄 Fetching LeetCode problems page ${page} (${limit} per page)...`);
        const problemsResponse = await fetch(LEETCODE_GRAPHQL_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'User-Agent': 'Mozilla/5.0 (compatible; LeetCodeTracker/1.0)'
            },
            body: JSON.stringify({
                query: PROBLEMS_LIST_QUERY,
                variables: {
                    categorySlug: '',
                    limit: limit,
                    skip: page * limit,
                    filters: {}
                }
            })
        });
        if (!problemsResponse.ok) {
            throw new Error(`HTTP error! status: ${problemsResponse.status}`);
        }
        const problemsData = await problemsResponse.json();
        if (problemsData.errors) {
            console.error('GraphQL errors:', problemsData.errors);
            res.status(400).json({ error: 'GraphQL errors', details: problemsData.errors });
            return;
        }
        const questions = problemsData.data.problemsetQuestionList.questions;
        // Convert to our format
        const problems = questions.map((question) => ({
            frontendId: parseInt(question.questionFrontendId),
            slug: question.titleSlug,
            title: question.title,
            difficulty: question.difficulty,
            tags: question.topicTags.map((tag) => ({
                name: tag.name,
                slug: tag.slug
            })),
            url: `https://leetcode.com/problems/${question.titleSlug}/`,
            lastSeenAt: new Date(),
            checksum: generateChecksum(question)
        }));
        console.log(`✅ Fetched ${problems.length} problems from page ${page}`);
        res.status(200).json({ success: true, problems, total: problems.length });
    }
    catch (error) {
        console.error('❌ Error in fetchLeetCodeProblemsByPage:', error);
        res.setHeader("Access-Control-Allow-Origin", origin);
        res.status(500).json({
            error: 'Failed to fetch problems',
            details: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});
// Helper function to generate checksum
function generateChecksum(question) {
    const data = `${question.questionFrontendId}-${question.title}-${question.difficulty}-${question.topicTags.map((t) => t.name).join(',')}`;
    return Buffer.from(data).toString('base64').slice(0, 16);
}
//# sourceMappingURL=index.js.map