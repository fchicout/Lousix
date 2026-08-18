---
marp: true
theme: default
paginate: true
header: 'Faculdade Senac Recife - Prof. Fábio Chicout'
footer: 'Coding: Linguagens e Técnicas - Meet 01 (2026.2)'
style: |
  section {
    background-color: #0d1117;
    color: #c9d1d9;
    font-family: 'Inter', system-ui, -apple-system, sans-serif;
  }
  h1, h2, h3 {
    color: #58a6ff;
  }
  h1 { font-size: 2.2rem; }
  h2 { font-size: 1.6rem; }
  code {
    background-color: #161b22;
    color: #79c0ff;
  }
  pre {
    background-color: #161b22 !important;
    border: 1px solid #30363d;
    border-radius: 8px;
  }
  section .bio-split {
    display: grid;
    grid-template-columns: 1fr 2fr;
    gap: 40px;
    align-items: center;
    width: 100%;
  }
  section .bio-photo-wrapper {
    position: relative;
    width: 100%;
  }
  section img.portrait {
    border-radius: 12px;
    width: 100% !important;
    max-width: 100%;
    height: auto;
    object-fit: cover;
    border: 1px solid #30363d;
    box-shadow: 0 15px 40px rgba(0,0,0,0.6);
    margin: 0;
    display: block;
  }
  section img.qr {
    position: absolute;
    bottom: -25px;
    left: -15px;
    width: 100px;
    height: 100px;
    background-color: white;
    padding: 6px;
    border-radius: 12px;
    border: 3px solid #FF6B00;
    box-shadow: 0 5px 20px rgba(0,0,0,0.5);
    z-index: 10;
    margin: 0;
  }
  section .bio h1 {
    font-size: 40px !important;
    margin-bottom: 5px;
    color: #FF6B00 !important;
  }
  section .bio h3 {
    font-size: 20px !important;
    color: #8b949e !important;
    font-weight: 300;
    margin-bottom: 20px;
    border-bottom: 1px solid #30363d;
    padding-bottom: 10px;
    display: inline-block;
  }
  .pain-box {
    background: rgba(255, 107, 107, 0.1);
    border-left: 4px solid #ff6b6b;
    padding: 15px;
    border-radius: 6px;
    margin-top: 10px;
  }
  .cure-box {
    background: rgba(81, 207, 102, 0.1);
    border-left: 4px solid #51cf66;
    padding: 15px;
    border-radius: 6px;
    margin-top: 10px;
  }
  .memory-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 10px;
    text-align: center;
    margin-top: 15px;
  }
  .memory-cell {
    background: #21262d;
    border: 1px solid #30363d;
    padding: 10px;
    border-radius: 6px;
    font-family: monospace;
    font-size: 0.9rem;
  }
---

# Bem-vindos ao Semestre 2026.2
## Disciplina: Coding: Linguagens e Técnicas

**Prof. Fábio Chicout**
Faculdade Senac Pernambuco

---

<div class="bio-split">
  
  <div class="bio-photo-wrapper">
    <img src="../../../00-common/profile.jpeg" class="portrait" alt="Foto Fábio Chicout">
    <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https://www.linkedin.com/in/fabiocesar" class="qr" alt="QR Code LinkedIn">
  </div>

  <div class="bio">
    <h1>Fábio Chicout</h1>
    <h3>Pesquisador de Cibersegurança & Especialista DevSecOps</h3>
    <ul>
      <li>Pesquisador no <strong>CISSA</strong> (CyberSecurity & AI)</li>
      <li>Liderando a cultura <strong>DevSecOps</strong> na TI da <strong>UFPE</strong></li>
      <li>Especialista em Automação de Infraestrutura & Arquitetura Web</li>
      <li>Quasi-Bacharel em Matemática</li>
    </ul>
  </div>

</div>

---

# A Jornada do Semestre 2026.2
### Do Baixo Nível ao Ecossistema Web Enterprise

* **Bloco 1 (Meets 01–02):** **Conclusão de Linguagem C Puro**
  * `struct`, `typedef`, Ponteiros e Alocação Dinâmica (`malloc`/`free`).
* **Bloco 2 (Meets 03–11):** **Programação Orientada a Objetos com Java**
  * JVM, Encapsulamento, Herança, Polimorfismo, Interfaces, Collections e SOLID.
* **Bloco 3 (Meets 12–18):** **Web Full-Stack (Angular + Spring Boot)**
  * Frontend Angular, consumo de REST APIs e Backend Java com Spring Boot & JPA.

---

# Regras do Jogo: O Sistema de Conceitos
### No Senac, avaliamos competências e autonomia técnica.

| Conceito | Aproveitamento | Significado |
| :---: | :---: | :--- |
| **E** | > 95% | **Excelente:** Superou as expectativas. Arquitetura soberana. |
| **O** | > 85% | **Ótimo:** Atendeu plenamente aos requisitos analíticos. |
| **B** | > 70% | **Bom:** Atendeu aos requisitos operacionais. |
| **ANS** | 50% a 70% | **Atd. Não Suficiente:** Precisa de Recuperação. |
| **I** | < 50% | **Insuficiente:** Reprovado ou base conceitual não demonstrada. |

---

# Metodologia Hypatia: "Pain-First"
### Por que começamos induzindo a dor do código?

Seguiremos o protocolo de **PBL (Problem-Based Learning)**:

1. **Indução da Dor:** Bug ou falha de arquitetura antes da teoria.
2. **Dissonância Cognitiva:** A tentativa manual falha ou se torna inviável.
3. **Ferramenta:** Introduzimos a técnica ou estrutura que cura essa dor.
4. **Soberania:** Você domina o modelo mental da solução.

---

# Calendário 2026.2 (Datas Chave)

* **Início das Aulas:** 10 de Agosto.
* **1º Processo Avaliativo:** Outubro (Devolutiva: 05 a 10/10).
* **2º Processo Avaliativo:** Dezembro (Devolutiva: 07 a 12/12).
* **Recuperação:** 14 a 18 de Dezembro (Devolutiva: 21 e 22/12).
* **Fechamento:** 23 de Dezembro.

---

<!-- _class: lead -->
# Meet 01: Linguagem C Puro
## Da Memória Fragmentada ao Agrupamento Semântico (`struct` & `typedef`)

---

# Phase 1: Indução da Dor
### O Pesadelo dos 4 Vetores Paralelos

Imagine um sistema de cadastro de alunos em C puro (C99):

```c
#include <stdio.h>

int ids[100];
char nomes[100][50];
int idades[100];
float notas[100];
```

<div class="pain-box">
  <strong>O Problema da Fragmentação:</strong> Os dados de um único aluno estão dispersos em 4 vetores independentes na RAM. Não existe ligação física entre <code>nomes[3]</code> e <code>notas[3]</code>.
</div>

---

# The Live Challenge (3-Minute Pressure Test)
### Troca de Posição (Swap)

> **Desafio:** Escreva uma função `trocar_posicao(int i, int j)` para inverter a posição do aluno no índice 3 com o aluno no índice 42.

```c
void trocar_posicao(int i, int j) {
    // Você precisa trocar ids[i] <-> ids[j]
    // Precisa trocar nomes[i] <-> nomes[j] (usando strcpy)
    // Precisa trocar idades[i] <-> idades[j]
    // Precisa trocar notas[i] <-> notas[j]
}
```

<div class="pain-box">
  <strong>Diagnóstico Forense:</strong> Se você esquecer de trocar 1 dos 4 vetores, a nota da Ana passa para o Carlos! O sistema perde a integridade de dados.
</div>

---

# Phase 2: Dissonância Cognitiva
### Por que o seu código mentiu para você?

1. **Homogeneidade dos Vetores:**
   * Vetores em C guardam múltiplos elementos do **mesmo tipo**.
   * Entidades do mundo real são **heterogêneas** (texto, inteiros, decimais).

2. **Assinaturas Bloqueadas e Poluídas:**
   ```c
   // Para processar um aluno, você precisa passar 4 ponteiros!
   void atualizar_cadastro(int ids[], char nomes[][50], int idades[], float notas[], int idx);
   ```

3. **Custo Cognitivo:** Leitura cara, manutenção frágil e alto risco de desincronização.

---

# Phase 3: A Cura — Plain C `struct`
### Agrupamento Semântico Contíguo em RAM

Uma `struct` define um **molde de memória** que agrupa dados heterogêneos sob um único nome de tipo.

```c
#include <stdio.h>

struct Aluno {
    int id;
    char nome[50];
    int idade;
    float nota;
};
```

<div class="cure-box">
  <strong>Vantagem de Memória:</strong> Todos os campos pertencem a um único bloco contíguo na RAM. 
</div>

---

# Anatomia de Memória de uma `struct`

Quando declaramos `struct Aluno a1;`, a RAM aloca um bloco sequencial:

<div class="memory-grid">
  <div class="memory-cell">id<br><small>int (4 bytes)</small></div>
  <div class="memory-cell">nome<br><small>char[50] (50 bytes)</small></div>
  <div class="memory-cell">idade<br><small>int (4 bytes)</small></div>
  <div class="memory-cell">nota<br><small>float (4 bytes)</small></div>
</div>

```c
struct Aluno a1 = {101, "Carlos Silva", 20, 8.5f};

printf("Tamanho em RAM: %lu bytes\n", sizeof(struct Aluno));
printf("Endereço base: %p\n", (void*)&a1);
printf("Endereço campo nome: %p\n", (void*)&a1.nome);
```

---

# Phase 4: O Refinamento Syntactic Sugar — `typedef`
### Criando Tipos de Primeira Classe

Sem `typedef`, somos obrigados a escrever a palavra-chave `struct` em todos os lugares:

```c
// Sem typedef (verboso)
struct Aluno aluno1;
void imprimir(struct Aluno a);

// Com typedef (Tipo de Primeira Classe)
typedef struct {
    int id;
    char nome[50];
    int idade;
    float nota;
} Aluno;

Aluno aluno1; // Direto e semântico!
void imprimir(Aluno a);
```

---

# Phase 5: Fortificação Prática (Refatoração)
### O Swap Atômico de 1 Linha!

Com um vetor de `structs` (`Aluno turma[100]`), a troca de posição se torna atômica:

```c
typedef struct {
    int id;
    char nome[50];
    int idade;
    float nota;
} Aluno;

Aluno turma[100];

void trocar_aluno(Aluno turma[], int i, int j) {
    Aluno temp = turma[i];
    turma[i] = turma[j];
    turma[j] = temp; // C copia o bloco completo de RAM de uma vez!
}
```

---

# 💣 O Sabotador Embutido (Passagem por Valor)
### Um Spoiler para o Meet 02...

Analise esta função:

```c
void atualizar_nota(Aluno a, float nova_nota) {
    a.nota = nova_nota;
}

int main() {
    Aluno a1 = {1, "Ana", 19, 7.0f};
    atualizar_nota(a1, 10.0f);
    printf("Nota final: %.1f\n", a1.nota); // Imprime 7.0! Por quê?
    return 0;
}
```

<div class="pain-box">
  <strong>Por que a nota NÃO mudou na main()?</strong><br>
  Em C, structs são passadas por <em>Cópia (Valor)</em> na Pilha (Stack). Para alterar o estado original, precisamos de <strong>Ponteiros e Endereços de Memória (`&a1`)</strong>.
</div>

---

# Próximos Passos (Meet 02)

* **Tema:** Aritmética de Ponteiros & Alocação Dinâmica (`malloc`/`free`)
* Como passar a referência de uma `struct` com o operador seta (`->`).
* Como criar coleções de alunos em tamanho dinâmico na Heap.

---

# Dúvidas?
## Vejo vocês na próxima terça, às 08:00 na Sala 1406!
