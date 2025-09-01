#!/bin/bash

# Script para garantir que o servidor rode na porta 3002 sem conflitos

echo "🔧 Preparando servidor para rodar na porta 3002..."

# Para qualquer processo Node.js que possa estar rodando
echo "🛑 Parando processos Node.js existentes..."
taskkill //F //IM node.exe 2>/dev/null || true
pkill -f node 2>/dev/null || true

# Aguarda um momento para garantir que os processos foram encerrados
sleep 2

# Inicia o servidor
echo "🚀 Iniciando servidor na porta 3002..."
npm run start:dev
