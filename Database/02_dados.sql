USE retrogames;

INSERT INTO tb_condicao_jogo (co_condicao_jogo, ds_condicao_jogo) VALUES
(1, 'Novo'),
(2, 'Usado'),
(3, 'Recondicionado');

INSERT INTO tb_perfil (co_perfil, ds_perfil) VALUES
(1, 'Administrador'),
(2, 'Cliente');

INSERT INTO tb_plataforma (no_plataforma, no_fabricante, nu_ano_lancamento) VALUES
('Super Nintendo', 'Nintendo', 1990),
('Mega Drive', 'Sega', 1988),
('PlayStation 1', 'Sony', 1994),
('Nintendo 64', 'Nintendo', 1996),
('Atari 2600', 'Atari', 1977),
('Master System', 'Sega', 1985),
('Game Boy', 'Nintendo', 1989);

INSERT INTO tb_genero (no_genero) VALUES
('Ação'),
('Aventura'),
('RPG'),
('Plataforma'),
('Luta'),
('Corrida'),
('Esportes'),
('Puzzle'),
('Shooter');

INSERT INTO tb_jogo (no_jogo, ds_jogo, nu_ano_lancamento, vl_preco, qt_estoque, st_ativo, dt_cadastro, co_plataforma, co_condicao_jogo) VALUES
('Super Mario World', 'Clássico jogo de plataforma do Mario.', 1990, 150.00, 5, TRUE, NOW(), 1, 2),
('Sonic the Hedgehog', 'Primeiro jogo do ouriço azul.', 1991, 120.00, 3, TRUE, NOW(), 2, 2),
('Final Fantasy VII', 'RPG épico que redefiniu o gênero.', 1997, 300.00, 2, TRUE, NOW(), 3, 1),
('Super Mario 64', 'O primeiro Mario em 3D.', 1996, 200.00, 0, TRUE, NOW(), 4, 3),
('Pac-Man', 'O clássico come-come.', 1980, 50.00, 1, FALSE, NOW(), 5, 2),
('Alex Kidd in Miracle World', 'O mascote original da Sega.', 1986, 90.00, 4, TRUE, NOW(), 6, 2),
('Tetris', 'O quebra-cabeça mais famoso do mundo.', 1989, 80.00, 10, TRUE, NOW(), 7, 2),
('The Legend of Zelda: A Link to the Past', 'Aventura épica no SNES.', 1991, 250.00, 2, TRUE, NOW(), 1, 1),
('Street Fighter II', 'O rei dos jogos de luta.', 1991, 130.00, 8, TRUE, NOW(), 1, 2),
('Mortal Kombat', 'Luta com fatalities.', 1992, 140.00, 5, TRUE, NOW(), 2, 2),
('Crash Bandicoot', 'Plataforma frenética.', 1996, 180.00, 4, TRUE, NOW(), 3, 3),
('GoldenEye 007', 'Shooter revolucionário para consoles.', 1997, 220.00, 6, TRUE, NOW(), 4, 2),
('Space Invaders', 'Defenda a Terra dos alienígenas.', 1978, 40.00, 3, TRUE, NOW(), 5, 2),
('Phantasy Star', 'RPG pioneiro nos consoles 8-bit.', 1987, 350.00, 1, TRUE, NOW(), 6, 1),
('Pokémon Red', 'Temos que pegar!', 1996, 280.00, 7, TRUE, NOW(), 7, 2),
('Chrono Trigger', 'Um dos melhores RPGs já feitos.', 1995, 500.00, 2, TRUE, NOW(), 1, 1),
('Castlevania: Symphony of the Night', 'O criador do estilo Metroidvania.', 1997, 400.00, 3, TRUE, NOW(), 3, 2),
('Donkey Kong Country', 'Gráficos pré-renderizados incríveis.', 1994, 160.00, 5, TRUE, NOW(), 1, 2),
('Gran Turismo', 'O simulador de corrida real.', 1997, 100.00, 4, TRUE, NOW(), 3, 2),
('Super Smash Bros.', 'Luta com mascotes da Nintendo.', 1999, 210.00, 5, TRUE, NOW(), 4, 2);

INSERT INTO tb_jogo_genero (co_jogo, co_genero) VALUES
(1, 4), (1, 2),
(2, 4), (2, 1),
(3, 3),
(4, 4),
(5, 8),
(6, 4),
(7, 8),
(8, 2), (8, 3),
(9, 5),
(10, 5),
(11, 4),
(12, 9), (12, 1),
(13, 9),
(14, 3),
(15, 3),
(16, 3),
(17, 2), (17, 4),
(18, 4),
(19, 6),
(20, 5);
