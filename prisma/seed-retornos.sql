-- Seed para categorias de guincho
INSERT INTO categorias_guincho (nome, valorKm, ativa) VALUES 
('Leve', 4.0, true),
('Pesado', 6.0, true),
('Plataforma', 5.5, true),
('Munck', 8.0, true);

-- Seed para empresa exemplo
INSERT INTO empresas (nome, cnpj, email, telefone, baseEndereco, baseLatLng, ativa) VALUES 
('Guincho Express', '12.345.678/0001-90', 'contato@guinchoexpress.com', '(27) 99999-9999', 'Vitória - ES', '-20.3155,-40.3128', true);

-- Seed para usuário admin
INSERT INTO users (email, password, nome, role, empresaId, ativo) VALUES 
('admin@guinchoexpress.com', '$2b$10$hash', 'Admin Guincho Express', 'ADMIN_EMPRESA', 1, true);
