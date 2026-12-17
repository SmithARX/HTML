 const inputPesquisa = document.getElementById("input-pesquisa");
        const btnLimpar = document.getElementById("limpar-pesquisa");
        const projetos = document.querySelectorAll("#lista-projetos > a");
        const msgSemResultados = document.getElementById("sem-resultados");

        // Remove acentos e deixa em minúsculo para facilitar a busca
        function normalizarTexto(texto) {
            return texto
                .toLowerCase()
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "");
        }

        function filtrarProjetos() {
            const termo = normalizarTexto(inputPesquisa.value.trim());
            let encontrados = 0;

            // Mostra ou esconde o botão "X" de limpar
            btnLimpar.style.display = termo.length > 0 ? "flex" : "none";

            projetos.forEach((card) => {
                const titulo = normalizarTexto(card.querySelector("h2").textContent);
                const descricao = normalizarTexto(card.querySelector("p").textContent);

                if (titulo.includes(termo) || descricao.includes(termo)) {
                    card.style.display = "flex";
                    encontrados++;
                } else {
                    card.style.display = "none";
                }
            });

            // Exibe aviso se nenhum projeto corresponder ao termo digitado
            msgSemResultados.style.display = encontrados === 0 ? "block" : "none";
        }

        inputPesquisa.addEventListener("input", filtrarProjetos);

        btnLimpar.addEventListener("click", () => {
            inputPesquisa.value = "";
            filtrarProjetos();
            inputPesquisa.focus();
        });