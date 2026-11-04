USE retrogames;

-- 1. Catálogo: jogos ativos com o nome da plataforma e a descrição da condição, ordenados por nome.
SELECT j.no_jogo, p.no_plataforma, c.ds_condicao_jogo 
FROM tb_jogo j
JOIN tb_plataforma p ON j.co_plataforma = p.co_seq_plataforma
JOIN tb_condicao_jogo c ON j.co_condicao_jogo = c.co_condicao_jogo
WHERE j.st_ativo = TRUE
ORDER BY j.no_jogo;

-- 2. Gêneros de um jogo informado (ex: jogo ID 1).
SELECT g.no_genero 
FROM tb_genero g
JOIN tb_jogo_genero jg ON g.co_seq_genero = jg.co_genero
WHERE jg.co_jogo = 1;

-- 3. Jogos de um gênero informado (ex: gênero ID 4 - Plataforma).
SELECT j.no_jogo 
FROM tb_jogo j
JOIN tb_jogo_genero jg ON j.co_seq_jogo = jg.co_jogo
WHERE jg.co_genero = 4;

-- 4. Quantidade de jogos por plataforma, incluindo as plataformas sem jogos.
SELECT p.no_plataforma, COUNT(j.co_seq_jogo) AS qt_jogos 
FROM tb_plataforma p
LEFT JOIN tb_jogo j ON p.co_seq_plataforma = j.co_plataforma
GROUP BY p.no_plataforma;

-- 5. Busca por parte do nome do jogo, com 5 itens por página.
SELECT * 
FROM tb_jogo 
WHERE no_jogo LIKE '%Mario%' 
LIMIT 5 OFFSET 0;


-- ==========================================
-- TESTES DE INTEGRIDADE (mantidos comentados para não quebrar a execução global, 
-- mas pode descomentar e testar um a um no terminal/Workbench se desejar).
-- ==========================================

-- Teste 1: Inserir jogo com co_plataforma inexistente
-- Resultado esperado: Erro 1452 (chave estrangeira)
-- INSERT INTO tb_jogo (no_jogo, nu_ano_lancamento, vl_preco, qt_estoque, dt_cadastro, co_plataforma, co_condicao_jogo) VALUES ('Teste', 2020, 100, 1, NOW(), 999, 1);

-- Teste 2: Inserir plataforma com nome já cadastrado
-- Resultado esperado: Erro 1062 (UNIQUE)
-- INSERT INTO tb_plataforma (no_plataforma, no_fabricante, nu_ano_lancamento) VALUES ('Super Nintendo', 'Nintendo', 1990);

-- Teste 3: Excluir plataforma que possui jogos
-- Resultado esperado: Erro 1451 (chave estrangeira)
-- DELETE FROM tb_plataforma WHERE co_seq_plataforma = 1;

-- Teste 4: Inserir jogo com no_jogo nulo
-- Resultado esperado: Erro 1048 (NOT NULL)
-- INSERT INTO tb_jogo (no_jogo, nu_ano_lancamento, vl_preco, qt_estoque, dt_cadastro, co_plataforma, co_condicao_jogo) VALUES (NULL, 2020, 100, 1, NOW(), 1, 1);

-- Teste 5: Inserir jogo com vl_preco igual a 0
-- Resultado esperado: Aceito. A regra fica no Service (RN06) e não no banco de dados.
-- INSERT INTO tb_jogo (no_jogo, nu_ano_lancamento, vl_preco, qt_estoque, dt_cadastro, co_plataforma, co_condicao_jogo) VALUES ('Jogo Teste Preco Zero', 2020, 0, 1, NOW(), 1, 1);
-- (Remoção do dado de teste caso o insira)
-- DELETE FROM tb_jogo WHERE no_jogo = 'Jogo Teste Preco Zero';