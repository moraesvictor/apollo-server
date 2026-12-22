import { getRoute } from './utils/utils.js';
import fetch from 'node-fetch';
import { makeDataLoader } from './utils/dataloader.js';
import { PostDataSource } from './post/dataSource.js';
import { UserDataSource } from './user/dataSource.js';

export const createContext = ({ cache }) => {
  return {
    makeUserDataLoader: makeDataLoader(
      (_) => getRoute(fetch)(_, 'users'),
      'users',
    ),
    makePostDataLoader: makeDataLoader(
      (_) => getRoute(fetch)(_, 'posts'),
      'posts',
    ),
    // Data Source é uma classe que é tem sua response armazenada no contexto do Apollo
    // sua principal utlidade neste caso é fazer os métodos HTTP de uma API Rest na nossa aplicação.
    // O Ideal é que cada type seja feito em um arquivo diferente, para que não haja problema de chaves no cache
    // no momento da requisição.
    // A grande facilidade do DataSource se dá na facilidade de manejo das operações que desejamos fazer, seja get, post e etc...
    // Desta forma, evitamos fazer um fetch através do node-fetch ou de maneira nativa.
    // Resumindo:
    // Ao invés de criarmos uma função para fazer o fetch, criarmos toda uma esquematização na outra função para transformar aquilo
    // em um JSON e todo esse procedimento padrão. A classe DataSource já nos proporciona os métodos.
    // Além disso, existem algumas conveniências realcionadas a conversão de URL
    dataSources: {
      postsDataSource: new PostDataSource({ cache }),
      userDataSource: new UserDataSource({ cache }),
    },
  };
};
